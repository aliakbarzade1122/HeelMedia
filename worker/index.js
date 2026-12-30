const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function validText(value, max) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

function validHttpUrl(value, optional = false) {
  if (optional && value === "") return true;
  if (!validText(value, 2048)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

async function verifyAdmin(request, env) {
  if (!env.ACCESS_ISSUER || !env.ACCESS_AUD || !env.ADMIN_EMAIL) return false;
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  try {
    const decode = (value) => JSON.parse(atob(value.replace(/-/g, "+").replace(/_/g, "/")));
    const header = decode(parts[0]);
    const claims = decode(parts[1]);
    if (header.alg !== "RS256" || !header.kid) return false;

    const issuer = env.ACCESS_ISSUER.replace(/\/$/, "");
    if (claims.iss !== issuer) return false;
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!aud.includes(env.ACCESS_AUD)) return false;
    if (typeof claims.exp !== "number" || claims.exp <= Date.now() / 1000) return false;
    if (typeof claims.nbf === "number" && claims.nbf > Date.now() / 1000) return false;
    if (String(claims.email || "").toLowerCase() !== env.ADMIN_EMAIL.toLowerCase()) return false;

    const response = await fetch(`${issuer}/cdn-cgi/access/certs`, {
      headers: { "accept": "application/json" },
      cf: { cacheTtl: 300, cacheEverything: true }
    });
    if (!response.ok) return false;
    const jwks = await response.json();
    const jwk = (jwks.keys || []).find((key) => key.kid === header.kid && key.kty === "RSA");
    if (!jwk) return false;

    const key = await crypto.subtle.importKey(
      "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
    );
    const signature = Uint8Array.from(
      atob(parts[2].replace(/-/g, "+").replace(/_/g, "/")),
      (char) => char.charCodeAt(0)
    );
    const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, signature, data);
  } catch {
    return false;
  }
}

function validateMedia(body) {
  if (!body || !["movie", "series"].includes(body.media_type)) return false;
  if (!validText(body.title_en, 180) || !validText(body.title_fa, 180)) return false;
  if (!validText(body.download_url, 2048) || !validHttpUrl(body.download_url)) return false;
  if (!validHttpUrl(body.poster_url || "", true)) return false;
  if (body.release_year != null &&
      (!Number.isInteger(body.release_year) || body.release_year < 1888 || body.release_year > 2100)) return false;
  if (body.status != null && !["draft", "published"].includes(body.status)) return false;
  for (const field of ["synopsis_en", "synopsis_fa"]) {
    if (body[field] != null && (typeof body[field] !== "string" || body[field].length > 5000)) return false;
  }
  return true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/media" && !url.pathname.startsWith("/api/media/")) {
      return json({ error: "Not found" }, 404);
    }
    if (!env.DB) return json({ error: "Service unavailable" }, 503);

    if (request.method === "GET" && url.pathname === "/api/media") {
      const { results } = await env.DB.prepare(
        "SELECT id, media_type, title_fa, title_en, synopsis_fa, synopsis_en, release_year, poster_url, download_url FROM media_items WHERE status = 'published' ORDER BY created_at DESC LIMIT 200"
      ).all();
      return json({ items: results || [] });
    }

    if (!["POST", "PUT", "DELETE"].includes(request.method)) {
      return json({ error: "Method not allowed" }, 405);
    }
    if (!(await verifyAdmin(request, env))) {
      return json({ error: "Unauthorized" }, 401);
    }

    if (request.method === "POST" && url.pathname === "/api/media") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
      if (!validateMedia(body)) return json({ error: "Invalid media fields" }, 400);
      const id = crypto.randomUUID();
      await env.DB.prepare(
        "INSERT INTO media_items (id, media_type, title_fa, title_en, synopsis_fa, synopsis_en, release_year, poster_url, download_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(id, body.media_type, body.title_fa.trim(), body.title_en.trim(),
        body.synopsis_fa || "", body.synopsis_en || "", body.release_year ?? null,
        body.poster_url || "", body.download_url, body.status || "published").run();
      return json({ id }, 201);
    }

    const id = url.pathname.slice("/api/media/".length);
    if (!id || id.length > 80) return json({ error: "Invalid id" }, 400);

    if (request.method === "PUT") {
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
      if (!validateMedia(body)) return json({ error: "Invalid media fields" }, 400);
      const result = await env.DB.prepare(
        "UPDATE media_items SET media_type = ?, title_fa = ?, title_en = ?, synopsis_fa = ?, synopsis_en = ?, release_year = ?, poster_url = ?, download_url = ?, status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
      ).bind(body.media_type, body.title_fa.trim(), body.title_en.trim(),
        body.synopsis_fa || "", body.synopsis_en || "", body.release_year ?? null,
        body.poster_url || "", body.download_url, body.status || "published", id).run();
      return result.meta?.changes ? json({ updated: true }) : json({ error: "Not found" }, 404);
    }

    const result = await env.DB.prepare("DELETE FROM media_items WHERE id = ?").bind(id).run();
    return result.meta?.changes ? json({ deleted: true }) : json({ error: "Not found" }, 404);
  }
};
