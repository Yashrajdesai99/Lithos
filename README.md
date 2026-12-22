# Lithos — High-Purity Silicon Systems & AI PC Builder

A full-stack hardware storefront and custom PC builder pairing an interactive geological strata hero with a liquid-glass UI system, INR-priced component catalog, EMI/UPI checkout flow, and Gemini-powered engineering assistants with built-in local fallbacks.

## Features

- **Interactive Geology Hero & Silicon Journey** — Cursor-following radial spotlight revealing deeper strata layers, spring-damped scroll parallax, reduced-motion support, and a scroll-driven showcase from quartzite extraction to EUV lithography (`LithosHero`, `LithosShowcase`).
- **Hardware Catalog (53 Products, 16 Categories)** — Filterable, sortable storefront indexed in INR (`₹`) covering Accessories, Cabinets, Combos, Consoles, CPU Coolers, Graphics Cards, Keyboards, Monitors, Motherboards, Mouse, Power Supplies, Printers, Processors, RAM, Routers, and Storage, with grid/list toggle, quick compare, wishlist, and cart persistence in `localStorage`.
- **Product Detail Modal** — Interactive specs, benchmarks, reviews, Q&A, drag-to-rotate preview, similar hardware recommendations, and live Indian retailer lookup via `/api/product-realtime`.
- **AI Rig Builder** — Interactive budget presets (`₹75K`–`₹3.5L`) and workload selector (Gaming, Programming, AI & ML, Video & VFX, Streaming, Office & Study) backed by an isometric canvas blueprint and socket/RAM/PSU-verified configurations from `/api/pc-builder`.
- **Lithos Core Intelligence (AI Chat & Voice)** — Floating assistant with SSE streaming, Google Search grounding, local history persistence, voice input (Web Speech API), and optional Gemini TTS playback (`/api/tts`).
- **Flexible Checkout & EMI Finance** — Live 3/6/12/24-month EMI calculator (0% No-Cost EMI at 3 months, 13.5% APR on 6–24 months), optional 20% down payment toggle, promo codes, and simulated UPI QR checkout flow.
- **Member Workspace** — Account login screen with orbital wafer canvas, saved rigs, order stage tracking, wishlist management, and integrated assistant tab.
- **Custom Liquid-Glass UI Library** — Bespoke interactive controls under `src/components/liquid-glass/` (buttons, cards, dialogs, menus, accordions, tabs, sliders, switches, toasts, slide-to-confirm, wave/lens renderers).
- **Offline / No-Key Resilience** — All core AI endpoints (`/api/chat`, `/api/product-realtime`, `/api/pc-builder`, `/api/pixel-forge`) fall back cleanly to deterministic local catalog and compatibility logic when `GEMINI_API_KEY` is not configured.
- **PDF Catalog Compiler** — `generate_report.ts` builds a formatted A4 specification report using `jsPDF`.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4 |
| **Motion & Graphics** | `motion` (Framer Motion), GSAP, OGL, HTML5 Canvas, Lucide Icons |
| **UI Primitives** | Custom Liquid-Glass system, `@ui-sdk/core`, `@ui-sdk/react` |
| **Backend** | Node.js, Express 4, `tsx`, `esbuild`, `dotenv` |
| **AI & Documents** | `@google/genai` (Gemini Interactions API + Google Search grounding + TTS), `jsPDF` |

## Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- npm

### Installation & Local Dev

```bash
npm install
npm run dev
```

The Express server mounts Vite middleware and serves the app at `http://localhost:3000`.

### Optional Environment Variables

Copy `.env.example` to `.env` to enable live Gemini API responses:

```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
PORT=3000
```

> **Note:** `server.ts` calls `dotenv.config()`, which loads `.env`. Without `GEMINI_API_KEY`, chat, PC builder, real-time lookup, and pixel-forge automatically use built-in local fallbacks (`/api/tts` returns `503` without a key).

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Express + Vite dev server via `tsx server.ts` |
| `npm run build` | Build frontend (`vite build`) and bundle server to `dist/server.cjs` |
| `npm start` | Run the production server (`node dist/server.cjs`) |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Remove build artifacts |
| `npx tsx generate_report.ts` | Generate the catalog specification PDF report |

## API Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `POST` | `/api/chat` | Lithos Core assistant with SSE streaming, Google Search grounding, and local catalog fallback |
| `POST` | `/api/tts` | Speech synthesis via Gemini TTS (`v1beta`), returns base64 WAV audio |
| `POST` | `/api/product-realtime` | Live Indian market pricing, retailer links, and specs with catalog fallback |
| `POST` | `/api/pc-builder` | Budget- and compatibility-checked PC build generator using catalog IDs |
| `POST` | `/api/pixel-forge` | Retro hex-grid pixel art generator with local procedural fallback |

## Project Structure

```text
Lithos/
├── public/                  # Static assets (favicon)
├── src/
│   ├── assets/images/       # Product photography
│   ├── components/          # Hero, Showcase, Catalog, AI Builder, Chat, Finance, Dashboard, Login
│   │   └── liquid-glass/    # Custom glassmorphic UI library & canvas controls
│   ├── data/products.ts     # 53-item INR hardware catalog across 16 categories
│   ├── utils/               # Image optimization helpers
│   ├── App.tsx              # Main storefront shell & state persistence
│   ├── index.css            # Global styles and Tailwind CSS 4 setup
│   └── types.ts             # Shared TypeScript interfaces
├── generate_report.ts       # jsPDF master catalog & spec report generator
├── server.ts                # Express API routes + Vite/static serving
├── index.html               # Entry HTML, fonts, and Open Graph metadata
├── vite.config.ts           # Vite & React/Tailwind configuration
└── .env.example             # Sample environment configuration
```

## Notes

- Keep `.env` files local — `.gitignore` already excludes `.env*` while preserving `.env.example`.
- Account sign-in, UPI QR checkout, and order tracking are client-side demos backed by `localStorage`.
