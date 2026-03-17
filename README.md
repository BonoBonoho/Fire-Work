<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This repository now uses a production-friendly split:
- Frontend (Vite/React)
- Backend API (Express) for Gemini calls

View your app in AI Studio: https://ai.studio/apps/8f57c20f-da17-49a7-812d-ccca81e832d2

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies: `npm install`
2. Create `.env.local` from `.env.example` and set `GEMINI_API_KEY`
3. Run backend API: `npm run dev:api`
4. Run frontend app: `npm run dev`

Frontend runs at `http://localhost:3000` and proxies `/api` to backend.

## Deploy to Vercel

1. Push the repo to GitHub and import the project in [Vercel](https://vercel.com).
2. Set environment variables in the Vercel dashboard: `GEMINI_API_KEY` (required). Optionally: `GEMINI_MODEL`, `GEMINI_TEMPERATURE`, etc. (see `.env.example`).
3. Deploy. The app uses Vercel serverless functions for `/api/chat` and `/api/health`; the frontend is served from `dist/`.
