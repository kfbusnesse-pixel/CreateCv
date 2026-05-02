# CurriculAI

AI-powered CV generator — monorepo with web app + mobile app (Expo/React Native).

## Architecture

**Monorepo structure:**
- `apps/web` — React + Vite frontend (port 5000)
- `apps/api` — Express.js backend API (port 3001)
- `apps/mobile` — Expo / React Native mobile app (port 8080 for web preview, QR code for device)

**Tech stack:**
- Web frontend: React 18, Vite, TailwindCSS, shadcn/ui, Framer Motion, react-router-dom v7
- Backend: Express 5, OpenAI SDK (gpt-4o), dotenv
- Mobile: Expo SDK 52, Expo Router v4, React Native 0.76, TypeScript
- PDF export (web): html2pdf.js
- i18n: Custom context with translations (EN, FR, ES, AR incl. RTL) — both web and mobile

## Key Features

- AI CV generation via OpenAI GPT-4o (returns structured HTML)
- 4 CV templates: Simple (4.99€), Professional (7.99€), Premium (9.99€), Premium+Cover (12.99€)
- Multi-language UI + CV output: English, French, Spanish, Arabic (with RTL support)
- CV import: PDF/image/TXT → AI extraction pre-fills form
- Photo upload for profile picture
- Worldwide target country selection
- Mobile app: tab-based navigation (Home, Generate, Pricing, Settings), step wizard form, WebView CV preview

## Pages / Screens

### Web (apps/web)
- `/` — HomePage (hero + features + CTA)
- `/generator` — CV form + live preview + PDF download
- `/pricing` — Pricing plans
- `/about` — About page
- `/privacy`, `/terms`, `/legal` — Legal pages
- `/signin` — Sign In placeholder

### Mobile (apps/mobile)
- `(tabs)/index` — Home (hero + how it works)
- `(tabs)/generate` — Multi-step CV creation wizard (5 steps: Template, Personal, Professional, Experience/Education, Skills)
- `(tabs)/pricing` — Pricing plans
- `(tabs)/settings` — Language switcher + About + Legal links
- `preview` — Modal CV preview with WebView + Pay & Download CTA

## Running the App

```
# Web + API
npm run dev
# Runs web (port 5000) and API (port 3001) concurrently

# Mobile
cd apps/mobile && expo start --web --port 8080
# Or use the "Start Mobile" workflow
# Scan the QR code with Expo Go app for native device testing
```

## Environment Variables

The API requires:
- `AI_INTEGRATIONS_OPENAI_API_KEY` — OpenAI API key (Replit-managed integration)
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — OpenAI base URL (Replit-managed)
- `PORT` — API port (default 3001)

Mobile:
- `EXPO_PUBLIC_API_URL` — Backend API URL (default: `http://localhost:3001`)

## API Endpoints

- `GET /health` — Health check
- `POST /generate-cv` — Generate CV (body: name, jobTitle, experience, skills, education, language, template, targetCountry, …)
- `POST /extract-cv` — Extract/parse an uploaded CV file (multipart/form-data)

## Branding

- Brand: **CurriculAI** with animated logo (pulsing document icon + shimmer "AI" text)
- Colors: primary `#3b82f6` (blue), secondary `#6366f1` (indigo)
- AnimatedLogo component exists in both web (`apps/web/src/components/AnimatedLogo.jsx`) and mobile (`apps/mobile/components/AnimatedLogo.tsx`)

## Mobile Package Notes

All Expo packages are installed at the **root** node_modules (npm workspaces). The mobile app does NOT have its own `node_modules`. The Expo binary is at `/home/runner/workspace/node_modules/.bin/expo`.
