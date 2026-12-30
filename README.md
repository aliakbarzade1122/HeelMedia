# HeelMedia

A dark, bilingual (English/Persian) catalogue UI for discovering films and series.

## Current status

**Version:** 0.2.0 — frontend foundation, D1 schema, and protected Worker API source.

Implemented:
- Responsive dark cinematic interface
- English and Persian UI toggle, including RTL layout
- Search and type filters
- Film/series detail view
- Cloudflare D1 database created in the EU jurisdiction
- Initial `media_items` table and indexes
- Cloudflare Worker API source with server-side Cloudflare Access JWT verification for write operations

The current React interface still uses fictional demo content. The admin page is still a visual preview and is not connected to the API. No video files are hosted by HeelMedia.

## Stack

- React + Vite
- Cloudflare Workers
- Cloudflare D1
- Cloudflare Access for single-admin identity verification (deployment/configuration still required)

## Security design

- Public API reads return only published catalogue entries.
- Create, update, and delete operations require a valid Cloudflare Access JWT.
- The Worker verifies the JWT signature against Cloudflare Access public keys, issuer, audience, expiry, and an explicit admin email allowlist.
- The Worker fails closed when required Access settings are missing.
- SQL values use parameterized D1 statements.
- No credentials, tokens, or private keys belong in this repository.

Before deploying the Worker, configure these Worker bindings/secrets:
- D1 binding named `DB`, pointing to the HeelMedia database.
- `ACCESS_ISSUER`: exact Cloudflare Access team issuer URL.
- `ACCESS_AUD`: the Access application's audience tag.
- `ADMIN_EMAIL`: the one administrator email allowed to write.

Create a Cloudflare Access application and an allow policy for the administrator before enabling the API. Do not expose write routes until Access is configured and tested. The React admin interface still needs to be connected to these endpoints.

## Content and download links

Only add download links for content and sources that you are authorized to distribute. HeelMedia stores catalogue metadata and links; it does not host video files.

## Local development

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Remaining launch work

1. Configure Cloudflare Access and verify the single-admin identity.
2. Bind the Worker to the D1 database and set its non-public configuration.
3. Deploy the Worker and run security smoke tests (anonymous write denied, admin write accepted, invalid/expired JWT denied).
4. Connect the React catalogue and admin interface to the API.
5. Deploy the frontend and verify HTTPS, routing, and browser behavior.
6. Add real titles and authorized download sources.
