# SakuJalan

**AI-Powered Voice Money Tracker for Travelers**

> Built for the **Google DevFest Surabaya 2026 Mini Hackathon**

SakuJalan is a mobile-first web application designed for travelers who want to track vacation expenses effortlessly without tedious manual typing. Record a casual voice note in Indonesian, English, or mixed slang, and Gemini parses multiple items, handles mid-sentence self-corrections, splits shared bills with friends, and delivers proactive budget pacing feedback in seconds.

---

## Key Features

- **Natural Speech Parsing (Multi-Item & Self-Correction):**
  Records real audio using `MediaRecorder` (`audio/webm` / `audio/mp4`) with a live Web Audio waveform visualizer and sends base64 audio directly to the Gemini API (no browser Web Speech API). Understands Indonesian/English mixed speech, slang numbers (*goceng*, *ceban*, *gocap*, *cepek*, *25rb*), multiple items in one recording, and mid-sentence corrections (e.g., *"Beli kopi 25 ribu, eh salah 28 ribu ding, sama bensin 50 ribu pakai QRIS"*).
- **Auto Split-Bill (*Talangan Liburan*) & WhatsApp Summary:**
  Mentioning shared expenses with friends (e.g., *"Aku bayarin makan siang total 240 ribu buat berempat sama Budi, Ani, Raka"*) records only your personal share (`Rp 60.000`) in your trip budget while logging each friend's share in the **Split Bill** tab with a **Mark as Paid** toggle and a 1-click **Copy Tagihan ke WhatsApp** generator.
- **Proactive AI Budget Pacing:**
  Displays remaining trip budget, color-coded pacing progress bar, category breakdown, and contextual 1–2 sentence Indonesian feedback from Gemini after every new entry.
- **Multi-Wallet (*Dompet Baru*):**
  Switch between separate trip wallets from the top-left wallet pill or create new wallets with custom names, IDR budgets, duration presets (`3 Hari`, `4 Hari`, `7 Hari`, `Lainnya`), and live safe daily spending guidance.
- **1-Click Demo Account & Onboarding:**
  Includes a lightweight local login screen with **Coba Akun Demo (Tanpa Daftar)** (pre-populated with `"Trip Bali · 4 Hari"`, `Rp 2.500.000` budget, 3 sample expenses, and 2 sample split bills), two 1-click demo voice-pipeline prompt buttons (`Test: Ralat & Multi-Item` and `Test: Patungan Teman`), text-input fallback, and a 3-step first-time onboarding guide.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Motion
- **Backend Proxy:** Express (`server.ts`) serving Vite middleware in development and static assets in production
- **AI Engine:** `@google/genai` SDK using multimodal audio input (`inlineData`) and Structured Outputs (`responseMimeType: "application/json"` + `responseSchema`)
- **Audio Capture:** Browser `MediaRecorder` API + Web Audio `AnalyserNode`
- **Persistence:** Client-side `localStorage` (multi-account and multi-wallet support, zero external database setup required)
- **Design System:** *Warm Daylight / Editorial Minimalism* (`#F2EFE9` Warm Oat canvas, `#FAF8F5` Soft Linen surfaces, `#1B4332` Deep Pine Green, `#C85A32` Burnt Terracotta, `#E6ECE8` Soft Sage accents, Bricolage Grotesque + Instrument Sans + IBM Plex Mono, flat `1px` hairline borders)

---

## Architecture Overview

1. **Capture:** The user records audio via the bottom Push-to-Talk dock (or enters text / triggers a 1-click demo prompt).
2. **Server-Side AI Proxy (`POST /api/parse-expense`):** The client sends base64 audio (or text) alongside the active wallet's name, budget limit, and current total spent to Express (`server.ts`), keeping `GEMINI_API_KEY` strictly on the server.
3. **Structured Output Extraction:** Gemini transcribes and extracts sanitized JSON containing `transcript`, `expenses[]`, `splitBills[]`, and `budgetFeedback`.
4. **State & Persistence:** The app updates the active wallet's expenses, split bills, category breakdown, and AI pacing banner, persisting all state to `localStorage`.

---

## Getting Started

### Prerequisites

- Node.js 20+
- A Gemini API key (`GEMINI_API_KEY`)

### Setup & Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```

3. **Start the development server (runs on port `3000`):**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser and click **Coba Akun Demo (Tanpa Daftar)** to explore immediately.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Runs Express + Vite development server on port `3000` |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run start` | Starts the Express server (`server.ts`) |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npx tsx --test src/utils/finance.test.ts` | Runs unit tests for IDR formatting, budget pacing, split-bill summaries, and AI output normalization |

---

## Project Structure

```text
├── server.ts                       # Express server & /api/parse-expense Gemini proxy
├── index.html                      # Entry HTML & typography fonts
├── .env.example                    # Environment variable template
└── src/
    ├── App.tsx                     # Root application state, session, & multi-wallet wiring
    ├── types.ts                    # Shared TypeScript interfaces
    ├── index.css                   # Warm Daylight Tailwind v4 theme tokens
    ├── hooks/
    │   └── useVoiceRecorder.ts     # MediaRecorder + Web Audio waveform + base64 encoder
    ├── utils/
    │   ├── api.ts                  # Client wrapper for /api/parse-expense
    │   ├── finance.ts              # Pure financial calculations & WhatsApp bill formatter
    │   ├── finance.test.ts         # Node test suite for finance & wallet logic
    │   ├── seedData.ts             # Demo Bali wallet & fresh account factories
    │   └── storage.ts              # Multi-account & multi-wallet localStorage persistence
    └── components/
        ├── LoginScreen.tsx         # Local email/password login + 1-click Demo Account
        ├── OnboardingModal.tsx     # 3-step interactive first-time tutorial
        ├── WalletSwitcherModal.tsx # Multi-wallet switcher modal
        ├── CreateWalletModal.tsx   # Create new trip wallet form with daily budget guidance
        ├── TripBudgetCard.tsx      # Hero budget card, progress bar, & AI pacing banner
        ├── CategoryBreakdown.tsx   # Stacked category spending bar & breakdown
        ├── ExpenseList.tsx         # Personal transaction list
        ├── SplitBillList.tsx       # Friend split-bill tracker & WhatsApp copy button
        ├── VoiceActionDock.tsx     # Fixed bottom push-to-talk mic dock & demo triggers
        ├── TextInputModal.tsx      # Manual text input fallback
        ├── ResetModal.tsx          # Reset / restore demo wallet confirmation
        ├── SakuJalanLogo.tsx       # Custom geometric brand mark
        ├── Toast.tsx               # Feedback toast notifications
        └── categoryMeta.ts         # Category icons & Warm Daylight color mapping
```

---

## Hackathon Context

Created for the **Google DevFest Surabaya 2026 Mini Hackathon** to showcase practical multimodal audio understanding and structured JSON outputs with the Gemini API in an everyday Indonesian travel companion.
