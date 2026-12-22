<div align="center">

<img src="./docs/assets/lithos-mark.svg" alt="Lithos logo" width="76" height="76" />

# Lithos

### Raw Earth. Refined Silicon. Intelligent Rig Building.

A full-stack silicon hardware storefront and custom PC builder pairing a geological strata hero with a bespoke liquid-glass UI system, an INR-indexed component catalog, EMI/UPI checkout, and Gemini-powered engineering assistants with deterministic offline fallbacks.

<p>
  <a href="https://lithosx.ai.studio">
    <img src="https://img.shields.io/badge/LIVE_DEMO-lithosx.ai.studio-ff073a?style=for-the-badge&logo=google&logoColor=white" alt="Live Demo — lithosx.ai.studio" />
  </a>
  <a href="https://github.com/Yashrajdesai99/Lithos">
    <img src="https://img.shields.io/badge/GitHub-Yashrajdesai99%2FLithos-0a0a0d?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repository" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-141418?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-141418?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript 5.8" />
  <img src="https://img.shields.io/badge/Vite-6-141418?style=flat-square&logo=vite&logoColor=646CFF" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-141418?style=flat-square&logo=tailwindcss&logoColor=06B6D4" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Express-4-141418?style=flat-square&logo=express&logoColor=ffffff" alt="Express 4" />
  <img src="https://img.shields.io/badge/Gemini_API-%40google%2Fgenai-141418?style=flat-square&logo=googlegemini&logoColor=8E75B2" alt="Gemini API" />
  <img src="https://img.shields.io/badge/Catalog-53_SKUs_%C2%B7_16_Categories-ff073a?style=flat-square" alt="53 SKUs across 16 categories" />
</p>

<p>
  <a href="#live-demo">Live Demo</a> &nbsp;·&nbsp;
  <a href="#visual-tour">Visual Tour</a> &nbsp;·&nbsp;
  <a href="#key-features">Features</a> &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#api-reference">API</a> &nbsp;·&nbsp;
  <a href="#catalog-snapshot">Catalog</a> &nbsp;·&nbsp;
  <a href="#tech-stack">Stack</a> &nbsp;·&nbsp;
  <a href="#quick-start">Quick Start</a>
</p>

<br />

<img src="./docs/screenshots/hero.png" alt="Lithos geological strata hero section with interactive spotlight" width="100%" />

</div>

---

## Live Demo

> [!TIP]
> **Explore Lithos live at [lithosx.ai.studio](https://lithosx.ai.studio)** — jump straight into the geological spotlight hero, browse the 53-item INR hardware catalog, test the interactive AI Rig Builder, and calculate live EMI plans.

| Destination | Link |
| :--- | :--- |
| **Live App** | [https://lithosx.ai.studio](https://lithosx.ai.studio) |
| **Source Code** | [https://github.com/Yashrajdesai99/Lithos](https://github.com/Yashrajdesai99/Lithos) |

---

## Visual Tour

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/hero.png" alt="Lithos Geology Hero" width="100%" />
      <p align="center"><strong>01 · Geological Strata Hero</strong><br /><sub>Pointer-tracked radial spotlight, spring-damped parallax layers, and direct CTAs into the catalog and builder.</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/catalog.png" alt="Lithos Hardware Catalog" width="100%" />
      <p align="center"><strong>02 · Hardware Catalog</strong><br /><sub>53 INR-indexed SKUs with liquid-glass category tabs, flagship carousel, filters, sort controls, and grid/list views.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/builder.png" alt="Lithos AI Rig Builder" width="100%" />
      <p align="center"><strong>03 · AI Rig Builder</strong><br /><sub>Interactive 3D isometric silicon blueprint canvas scaled by budget, paired with socket, DDR5, and PSU verification.</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/finance.png" alt="Lithos EMI Finance and UPI" width="100%" />
      <p align="center"><strong>04 · EMI Finance & UPI</strong><br /><sub>Live 3/6/12/24-month installment calculator (0% APR at 3 months), 20% down payment toggle, and promo codes.</sub></p>
    </td>
  </tr>
</table>

---

## Key Features

### Storytelling & Visual Craft
- **Interactive Geology Hero (`LithosHero`)** — Cursor-following radial mask reveals deeper quartzite strata with smooth spring inertia, GPU-composited scroll parallax, and full `prefers-reduced-motion` support.
- **Silicon Journey Showcase (`LithosShowcase`)** — Scroll-driven narrative from *Quartzite Extraction (98.5% SiO₂)* → *Monocrystalline Refinement (99.9999999%)* → *EUV Lithography (3nm class)* → *Flagship Architecture*.
- **Live 3D Topographic Footer (`LithosFooter`)** — Real-time HTML5 Canvas elevation mesh that rises into peaks under the cursor, pauses automatically when off-screen, and frames a monumental interactive `Lithos` wordmark.

### Custom Liquid-Glass UI System (`src/components/liquid-glass/`)
- Built in-house on React 19, Tailwind CSS 4, `@ui-sdk/core`, and `@ui-sdk/react` with a shared `quick` spring tempo.
- Includes `GlassButton` (pointer swell), `GlassActionButton` (droplet merge on press), `GlassTabs` (travelling magnifying lens), `GlassCard`, `GlassBadge`, `GlassSlideToConfirm`, `GlassButtonGroup`, `GlassCounter` (rolling digit drums), `GlassSearch`, `GlassSelect`, `GlassDropdownMenu`, `GlassAccordion`, `GlassToaster`, and tactile canvas controls (`RangeSlider`, `Switch`, `Checkbox`).

### AI Engineering Suite & Offline Resilience
- **AI Rig Builder (`AIPCBuilder`)** — Budget presets (`₹75K`, `₹1.5L`, `₹2.5L`, `₹3.5L`) and 6 workload profiles (*Gaming, Programming, AI & ML, Video & VFX, Streaming, Office & Study*) driving a reactive isometric silicon wireframe (`SiliconBlueprintCanvas`) and strict catalog-ID compatibility checks (CPU socket, DDR5 support, PSU wattage).
- **Lithos Core Intelligence (`AIChatBot`)** — Floating chat panel with SSE streaming, Google Search grounding citations, persistent conversation history, copy-to-clipboard, Web Speech API voice input, and optional Gemini TTS WAV playback.
- **Live Product Market Lookup (`ProductDetailModal`)** — Specs, benchmarks, reviews, Q&A, drag-to-rotate preview, similar hardware recommendations, and live Indian retailer comparisons (*PrimeABGB*, *MDComputers*, *Amazon India*).
- **Zero-Key Fallback Engine** — Every core AI endpoint (`/api/chat`, `/api/product-realtime`, `/api/pc-builder`, `/api/pixel-forge`) gracefully switches to deterministic local catalog, compatibility, and procedural logic whenever `GEMINI_API_KEY` is omitted.

### Commerce, Financing & Member Workspace
- **Full Storefront State (`App.tsx`)** — Category tabs, brand/price/stock filtering, sorting, grid/list switch, side-by-side compare tray, wishlist, and persistent shopping cart backed by `localStorage`.
- **EMI Finance & UPI (`ExtraFeatures`)** — Calculate installments for any hot product or cart total across `3m (0% No-Cost)`, `6m`, `12m`, or `24m` tenures at `13.5% APR`, toggle a `20%` down payment, apply coupon codes, and complete a simulated slide-to-confirm UPI QR checkout.
- **Member Dashboard & Auth (`UserDashboard`, `LoginPage`)** — Orbital wafer canvas login screen, saved rig configurations, staged order tracking (*Ordered → Packed → In Transit → Delivered*), wishlist management, and integrated assistant tab.
- **Master PDF Report Compiler (`generate_report.ts`)** — Generates a formatted A4 specification catalog report via `jsPDF`.

---

## Architecture

```mermaid
flowchart LR
  subgraph Client["React 19 + Vite 6 Client"]
    UI["Views (Hero · Catalog · Builder · Finance · Account)"]
    LG["Liquid-Glass UI Engine & Canvases"]
    LS[("localStorage (cart · wishlist · rigs · orders · chat)")]
    UI --- LG
    UI <--> LS
  end

  subgraph Server["Express 4 Server (server.ts)"]
    DEV["Vite Middleware (dev) / dist/server.cjs (prod)"]
    API["REST + SSE Routes (/api/chat · /api/tts · /api/pc-builder · /api/product-realtime · /api/pixel-forge)"]
    FB["Deterministic Local Fallbacks (src/data/products.ts)"]
    API --> FB
  end

  subgraph Cloud["External AI (Optional)"]
    GEM["Gemini Interactions API (@google/genai)"]
    GS["Google Search Grounding"]
    TTS["Gemini v1beta TTS (gemini-3.8-flash-lite-tts)"]
    GEM --- GS
  end

  UI <-->|"JSON / SSE"| API
  API -.->|"When GEMINI_API_KEY is set"| GEM
  API -.->|"Audio synthesis"| TTS
  DEV --- UI
```

---

## API Reference

| Method | Endpoint | With `GEMINI_API_KEY` | Without API Key (Fallback) |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/chat` | SSE-streamed or JSON reply via Gemini (`gemini-helium` → `gemini-3.5-flash-lite`) with Google Search citations | Local guide for greetings, silicon lithography, EMI, PSUs & catalog search |
| `POST` | `/api/tts` | Speech synthesis via `gemini-3.8-flash-lite-tts` (`v1beta`), returns base64 `audio/wav` (`Puck`, `Charon`, `Kore`, `Fenrir`, `Zephyr`) | Returns HTTP `503` (browser SpeechSynthesis remains available) |
| `POST` | `/api/product-realtime` | Web-grounded Indian market price, stock, retailer URLs, specs & buying summary | Catalog-backed price estimate & direct retailer search links |
| `POST` | `/api/pc-builder` | Schema-validated compatible build strictly referencing catalog product IDs | Tiered socket-, DDR5-, and PSU-verified builds (`₹75K`–`₹3.5L+`) |
| `POST` | `/api/pixel-forge` | `8×8` to `32×32` 2D hex-color pixel art grid + extracted palette | Procedural crystal/weapon pixel grid with theme-matched colors |

<details>
<summary><strong>Example: Generate a compatible PC build via <code>POST /api/pc-builder</code></strong></summary>

```bash
curl -X POST http://localhost:3000/api/pc-builder \
  -H "Content-Type: application/json" \
  -d '{"budget": 180000, "purpose": "AI Development"}'
```

Returns JSON containing verified catalog IDs (`cpuId`, `gpuId`, `ramId`, `motherboardId`, `storageId`, `cabinetId`, `psuId`, `coolerId`), `rationale`, and server-computed `estimatedTotalPrice` in INR.

</details>

---

## Catalog Snapshot

Indexed in **`src/data/products.ts`**: **53 SKUs** · **16 Categories** · **32 Brands** · **₹499 – ₹2,45,000**

| Category | SKUs | Category | SKUs | Category | SKUs |
| :--- | :---: | :--- | :---: | :--- | :---: |
| Processors | 7 | Storage | 4 | Monitors | 2 |
| Graphics Cards | 7 | Cabinets | 3 | Keyboards | 2 |
| RAM | 4 | Power Supplies | 3 | Mouse | 2 |
| Motherboards | 4 | CPU Coolers | 3 | Printers | 2 |
| Consoles | 4 | Accessories | 3 | Combos | 2 |
| Routers | 1 | | | | |

> **Brands represented (32):** AMD, Arctic, ASUS, Corsair, Crucial, Dell, Elgato, Epson, EVGA, G.Skill, Glorious, HP, Intel, Lian Li, Lithos, Logitech, Meta, Microsoft, MSI, Nintendo, Noctua, NVIDIA, NZXT, Razer, Samsung, Seasonic, Sony, TeamGroup, Thermalright, Valve, Western Digital, Wooting.

---

## Tech Stack

| Layer | Packages & Versions |
| :--- | :--- |
| **UI & Framework** | `react ^19.0.1`, `react-dom ^19.0.1`, `typescript ~5.8.2`, `vite ^6.2.3`, `tailwindcss ^4.1.14` |
| **UI Primitives** | Custom Liquid-Glass system, `@ui-sdk/core 0.1.0-beta.13`, `@ui-sdk/react 0.1.0-beta.13`, `lucide-react ^0.546.0` |
| **Motion & 3D** | `motion ^12.23.24`, `gsap ^3.15.0`, `ogl ^1.0.11`, `tw-animate-css ^1.4.0`, HTML5 Canvas |
| **Backend & Tooling** | `express ^4.21.2`, `dotenv ^17.2.3`, `tsx ^4.21.0`, `esbuild ^0.25.0` |
| **AI & Documents** | `@google/genai ^2.4.0`, `jspdf ^4.2.1` |

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/Yashrajdesai99/Lithos.git
cd Lithos
npm install
```

### 2. Optional Environment Configuration

Create a `.env` file from `.env.example` to unlock live Gemini responses and TTS:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
PORT=3000
```

> [!IMPORTANT]
> `server.ts` loads **`.env`** via `dotenv.config()`. Even without `GEMINI_API_KEY`, the full storefront, catalog, EMI calculator, chat fallback, PC builder fallback, and market lookup fallback work out of the box.

### 3. Run Locally

```bash
npm run dev
```

Open **`http://localhost:3000`** in your browser.

### Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Start Express + Vite middleware dev server (`tsx server.ts`) |
| `npm run build` | Compile client (`vite build`) and bundle server (`dist/server.cjs`) |
| `npm start` | Launch production server (`node dist/server.cjs`) |
| `npm run lint` | Run TypeScript type-check (`tsc --noEmit`) |
| `npm run clean` | Remove build outputs (`dist`, `server.js`) |
| `npx tsx generate_report.ts` | Build the A4 master catalog specification PDF via `jsPDF` |

---

## Project Structure

```text
Lithos/
├── docs/
│   ├── assets/lithos-mark.svg        # Vector brand mark used in README
│   └── screenshots/                  # Real captures (hero, catalog, builder, finance)
├── public/
│   └── favicon.ico
├── src/
│   ├── assets/images/                # Local flagship hardware photography
│   ├── components/
│   │   ├── liquid-glass/             # Bespoke glassmorphic UI library & canvas controls
│   │   ├── AIChatBot.tsx             # Floating SSE + grounded AI assistant & voice UI
│   │   ├── AIPCBuilder.tsx           # Isometric blueprint canvas & compatibility builder
│   │   ├── ExtraFeatures.tsx         # EMI calculator, coupons & UPI QR checkout
│   │   ├── LithosFooter.tsx          # Interactive 3D topographic terrain footer
│   │   ├── LithosHero.tsx            # Spotlight geology hero & scroll parallax
│   │   ├── LithosShowcase.tsx        # Quartzite-to-EUV silicon storytelling section
│   │   ├── LoginPage.tsx             # Orbital wafer canvas auth flow
│   │   ├── ProductCard.tsx           # Catalog cards with quick actions
│   │   ├── ProductDetailModal.tsx    # Specs, benchmarks, reviews, Q&A & live lookup
│   │   ├── ProductSkeleton.tsx       # Loading skeleton state
│   │   ├── SpotlightTilt.tsx         # 3D tilt & sheen card wrapper
│   │   └── UserDashboard.tsx         # Saved rigs, order stages, wishlist & assistant
│   ├── data/products.ts              # 53 INR-priced products across 16 categories
│   ├── utils/imageOptimizer.ts       # Image optimization & fallback helpers
│   ├── App.tsx                       # Main shell, routing state & localStorage sync
│   ├── index.css                     # Tailwind CSS 4 theme & custom utility styles
│   └── types.ts                      # Shared TypeScript interfaces
├── generate_report.ts                # jsPDF catalog & specification report compiler
├── index.html                        # Fonts, preload hints & Open Graph metadata
├── server.ts                         # Express API endpoints + Vite/static serving
├── vite.config.ts                    # Vite, React & Tailwind CSS 4 configuration
└── .env.example                      # Environment variable template
```

---

## Notes & Security

- **Secrets safety:** `.gitignore` ignores `.env*` while preserving `.env.example` — never commit real API keys.
- **Demo persistence:** Account sign-in, UPI QR confirmation, and order tracking run client-side and persist in browser `localStorage`.
- **Accessibility:** Key animations in `LithosHero`, `LithosShowcase`, `AIPCBuilder`, `UserDashboard`, and `LithosFooter` honor `prefers-reduced-motion`.

---

<div align="center">

**[Launch lithosx.ai.studio](https://lithosx.ai.studio)** &nbsp;·&nbsp; **[View Source on GitHub](https://github.com/Yashrajdesai99/Lithos)**

<sub>Built with React 19 · Vite 6 · Tailwind CSS 4 · Express · Gemini API</sub>

</div>
