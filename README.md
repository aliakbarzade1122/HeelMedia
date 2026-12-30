# HeelMedia

A dark, bilingual (English/Persian) catalogue UI for discovering films and series.

## Current status

**Version:** 0.1.0 — frontend foundation

The current build includes:
- Responsive dark cinematic interface
- English and Persian UI toggle (including RTL layout)
- Search and type filters
- Film/series detail view
- Admin workspace visual preview (not authenticated and not connected to a database yet)

The sample titles are fictional demo content. No video files are hosted by HeelMedia.

## Stack

- React
- Vite
- Lucide icons
- CSS
- Planned backend: Cloudflare Workers + D1

## Run locally

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Security and content

The admin preview is not a real secured admin panel yet. Do not add credentials or private secrets to frontend files. The next backend phase will add server-side admin authentication, protected write endpoints, and database access controls.

Only add download links for content and sources that you are authorized to distribute.

## Roadmap

1. Frontend foundation and bilingual UI
2. Cloudflare Worker API and D1 schema
3. Secure single-admin authentication
4. Content management for films, series, seasons, and episodes
5. Authorized external download links
6. Deployment and smoke tests
