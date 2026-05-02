# CV Generator AI

A full-stack AI-powered CV generator web app. Users fill in their information, choose a language, and the AI generates a professional, formatted CV that can be downloaded as a PDF.

## Architecture

**Monorepo structure:**
- `apps/web` — React + Vite frontend (port 5000)
- `apps/api` — Express.js backend API (port 3001)

**Tech stack:**
- Frontend: React 18, Vite, TailwindCSS, shadcn/ui, Framer Motion, react-router-dom v7
- Backend: Express 5, OpenAI SDK (gpt-4o), dotenv
- PDF export: html2pdf.js
- i18n: Custom context with translations (EN, FR, ES, AR incl. RTL)

## Key Features

- AI CV generation via OpenAI GPT-4o (returns structured HTML)
- Multi-language UI + CV output: English, French, Spanish, Arabic (with RTL support)
- PDF download of the generated CV
- Language preference saved in localStorage
- Mobile-responsive with hamburger navigation menu

## Pages

- `/` — HomePage (hero + features + CTA)
- `/generator` — CV form + live preview + PDF download
- `/about` — About page
- `/privacy` — Privacy policy
- `/terms` — Terms of service
- `/signin` — Sign In placeholder (auth coming soon)

## Running the App

```
npm run dev
```
Runs both web (port 5000) and API (port 3001) concurrently via `concurrently`.

## Environment Variables

The API requires:
- `OPENAI_API_KEY` — OpenAI API key (stored in `apps/api/.env`)
- `PORT` — API port (default 3001)
- `CORS_ORIGIN` — CORS allowed origin (default `*`)

## API Endpoints

- `GET /health` — Health check
- `POST /generate-cv` — Generate CV (body: name, jobTitle, experience, skills, education, languages, language)
