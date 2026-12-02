# VoxBridge Frontline — Multilingual Code-Switch Intent Roadmap & Studio

Enterprise architectural roadmap, intra-sentential code-switching intent recognition sandbox, and deterministic business process mapping platform for frontline teams operating in noisy Tier-2 and Tier-3 multilingual markets.

## Local Development & Deployment

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set `GEMINI_API_KEY` in `.env.local` (see `.env.example`).
3. Start the server:
   ```bash
   npm run dev
   ```

## Avoiding 404 Errors on GitHub Pages vs. Full-Stack Hosting

Because this is a **Next.js 15 App Router** full-stack application with server-side Gemini API routes (`/api/analyze-codeswitch` and `/api/synthesize-speech`):
- **Recommended Hosting**: Deploy directly via **Google Cloud Run**, **Vercel**, or **Node.js** (`npm run build && npm run start`).
- **Sub-path & Fallback Routing**: `app/not-found.tsx`, `app/roadmap/page.tsx`, `app/sandbox/page.tsx`, `app/matrix/page.tsx`, and `public/.nojekyll` are included so sub-route navigation and `_next` static assets never fail with a 404 error.
