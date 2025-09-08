# Assessment App (Launch-ready, static export)

## Run locally
```bash
npm install
npm run dev
```

## Build a static site
```bash
npm run build  # outputs to `out/`
# Deploy `out/` to any static host (Netlify, S3/CloudFront, Cloudflare Pages, etc.)
```

## Add instruments
- Add JSON files to `src/questions/` following the included examples.
- Update cutoffs in `scoring` if you want automatic interpretations.
- DERS-36 is fully wired (`src/questions/ders.json`).

## AI Narrative (serverful mode)
This app can generate a multi-page, psychoeducational narrative on the **/print** page.

1. Set your API key in `.env.local`:
   ```bash
   cp .env.example .env.local
   # edit OPENAI_API_KEY
   ```
2. Run in serverful mode (recommended for AI):
   ```bash
   npm run dev
   # or deploy to Vercel without STATIC_EXPORT
   ```
3. To build static (no AI narrative), use:
   ```bash
   npm run build:export
   # outputs static site in `out/`
   ```

The endpoint is implemented at `src/pages/api/generate-report.ts`. If the AI service is unavailable, the print page falls back to a concise static narrative so clinicians can still export a PDF.

## GitHub Pages Deployment

### 1) Push to GitHub
Create a new repo (or use an existing one) and push this project to the `main` branch.

### 2) Enable Pages
- Go to **Settings → Pages**.
- Set **Source** to **Deploy from a branch** and select **gh-pages** branch (it will appear after first deploy).

### 3) Automatic deploys via Actions
This repo includes `.github/workflows/gh-pages.yml`. On every push to `main`, GitHub will:
- Build with `STATIC_EXPORT=1` and `GITHUB_PAGES=1` (so assets are served from `/<repo>/`).
- Publish the `out/` folder to the `gh-pages` branch.

### 4) Open your site
After the first successful run, your site will be available at:
```
https://<your-username>.github.io/<your-repo-name>/
```

> **Note:** AI-generated narrative requires server-side execution and is **not available** on GitHub Pages (static hosting). The print page falls back to a static narrative if no API is reachable. For AI, deploy to a serverful host (e.g., Vercel) and set `OPENAI_API_KEY`.

## Replit Deployment

1. Create a **Node.js Repl**, then upload or import this project.
2. Open the **Secrets** (lock icon) and add:
   - `OPENAI_API_KEY` = your key
   - optional: `REPORT_MODEL` = `gpt-4o-mini`
3. Click **Run**. Replit sets the `PORT` environment variable automatically and the app binds to it.
   - No need to pass `--port`; `npm run dev` handles this.
   - The API route `/api/generate-report` will use your secret to generate narratives.
