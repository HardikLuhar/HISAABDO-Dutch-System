# 💸 Hisaabdo — Group Expense & Direct Debt Splitting Platform

<div align="center">

<img src="public/logo.jpg" alt="Hisaabdo Logo" width="110" height="110" style="border-radius: 20px;" />

**Smart, transparent group expenses, deterministic direct debt diversification, cross-group net UPI settlements, and Gemini AI receipt scanning.**

🚀 **Live App:** [https://hisaabdo-dutch-system.vercel.app/](https://hisaabdo-dutch-system.vercel.app/)

[![Live Demo](https://img.shields.io/badge/Live_App-Vercel-059669?style=for-the-badge&logo=vercel&logoColor=white)](https://hisaabdo-dutch-system.vercel.app/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/Gemini_AI-Vision-8E75C2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![PWA](https://img.shields.io/badge/PWA-Installable-FF6F00?style=for-the-badge&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

</div>

---

## 📖 Overview

**Hisaabdo** is a full-stack, mobile-first group expense and direct debt tracking platform designed for roommates, trips, events, and friends. Unlike splitters that redirect debts through unrelated third parties, Hisaabdo maintains an exact **Direct Debt Ledger** — preserving real borrower-to-creditor accountability while still allowing one-tap **cross-group net settlements** via UPI or Cash.

Visitors arrive on a clean **public homepage** explaining Hisaabdo and its expense diversification logic in plain English, and authenticated members get a fast, dark/light-themed **Progressive Web App (PWA)** backed by Express, Supabase PostgreSQL, Web Push notifications, and **server-side Google Gemini Vision receipt scanning**.

---

## ✨ Key Features

### 🏠 1. Public Landing Homepage & Zero-Email Authentication
- **Dedicated Visitor Homepage ([`HomePage.tsx`](src/components/HomePage.tsx)):** Explains Hisaabdo features, multi-payer diversification with an interactive toggle example, and top-navbar **Log In** / **Register** navigation.
- **Privacy-First Username Login:** Register and sign in with just a **unique username and password** — zero email collection or verification spam.
- **Account Recovery & Portals:** Recover forgotten passwords via 3 customizable **security questions**, or join shared groups directly via invite links and member passcodes.

### 🤖 2. Gemini AI Receipt Scanner (Server-Side Vision)
- **Scan Receipt with AI ([`AddExpenseModal.tsx`](src/components/AddExpenseModal.tsx), [`server/routes/ocr.ts`](server/routes/ocr.ts)):** Upload a receipt image (`JPG`, `JPEG`, `PNG`, `WebP`, up to `8 MB`) right inside the Add Expense form.
- **Structured JSON Extraction:** Securely calls `@google/genai` (`gemini-3.5-flash-lite`) from the Express backend with strict JSON schema output to extract:
  - Merchant / Business Name, Transaction Date (`YYYY-MM-DD`), Currency, Subtotal, Tax Amount, Total Amount, Category, and Individual Line Items.
  - Missing or unreadable fields explicitly return `null` — never fabricated.
- **Deterministic Validation & Review UI:** Validates calendar dates, numeric amounts, and whether `Subtotal + Tax == Total`; never silently overwrites user-typed fields; lets users review, edit, add/remove line items, and confirm before saving.

### 🧮 3. Deterministic Direct Debt & Diversification Engine
- **4 Split Strategies:**
  - `EQUAL` — Divides in integer paise so splits always sum to 100.00% of the bill.
  - `EXACT` — Specify exact amounts per participant.
  - `PERCENTAGE` — Split proportionally by percentage.
  - `SHARES` — Split by custom share weights.
- **Multi-Payer Proportional Diversification:** When multiple people pay for the same bill, each debtor's deficit is diversified across creditors in exact proportion to each creditor's surplus contribution.
- **Direct Pairwise Consolidation:** Cancels opposing debts directly between the same two people (`A → B` vs `B → A`), without ever redirecting debt to an unrelated third person.

### ⚡ 4. Cross-Group Total Summary, Counter-Offsets & 1-Tap UPI
- **Total Summary ([`TotalSummaryView.tsx`](src/components/TotalSummaryView.tsx)):** Aggregates balances across all shared groups into a single net position per contact.
- **Cross-Group Offsetting:** If you owe someone `₹800` in *Group A* and they owe you `₹100` in *Group B*, settling the net `₹700` atomically clears **both** Group A and Group B to `₹0` (plus supports `₹0` equal-offset clearance).
- **UPI App Deep Links & Anti-Fake Verification:** Launch Indian UPI apps directly (`upi://pay?...`) and confirm settlements through a two-step receiver verification prompt ([`PaymentVerificationModal.tsx`](src/components/PaymentVerificationModal.tsx)).

### 💬 5. Group Portal, Chat, Reminders & Admin Master Panel
- **Built-in Group Chat & Activity Feed:** Discuss bills, coordinate settlements, and audit every expense edit, deletion, and payment.
- **Web Push & Playful Nudges:** VAPID web push notifications plus interactive reminder overlays and sound effects (`reminder.mp3`).
- **Admin Master Control Panel ([`AdminPanelModal.tsx`](src/components/AdminPanelModal.tsx)):** Monitor DB latency and server health, manage users, inspect visit/login activity logs, and broadcast prioritized in-app notices with acknowledgement tracking.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Motion, Lucide Icons, Recharts, Canvas Confetti |
| **Backend** | Node.js (v20+), Express 4, TSX, REST API |
| **Database** | Supabase (PostgreSQL) with JSON/local fallback support |
| **AI Vision** | Google Gen AI SDK (`@google/genai`), Gemini Vision (`gemini-3.5-flash-lite`) |
| **Notifications & PWA** | Web Push (`web-push` VAPID), Service Worker (`public/sw.js`), Web App Manifest |
| **Deployment** | Vercel (Static Frontend + Serverless Express API) or Node.js Server |

---

## 📂 Project Structure

```text
hisaabdo/
├── public/                         # Static assets, PWA icons, sounds & service worker
│   ├── logo.jpg                    # Brand logo
│   ├── manifest.json               # PWA Web App Manifest
│   └── sw.js                       # Service Worker (caching & push notifications)
├── server/                         # Express backend
│   ├── migrations/                 # Sequential PostgreSQL SQL migrations (001–009)
│   ├── routes/                     # Modular API routes
│   │   ├── admin.ts                # Admin stats, users, activity logs & notices
│   │   ├── analytics.ts            # Group spending & category analytics
│   │   ├── auth.ts                 # Username login, registration & security questions
│   │   ├── chat.ts                 # Real-time group chat messages
│   │   ├── expenses.ts             # Expense CRUD, duplicate check & ledger sync
│   │   ├── groups.ts               # Group CRUD, invite codes & Total Summary endpoint
│   │   ├── notifications.ts        # In-app notifications, push & reminders
│   │   ├── ocr.ts                  # Gemini AI receipt scanning & validation endpoint
│   │   └── settlements.ts          # Direct settlements, multi-group claims & net-all
│   ├── app.ts                      # Express app setup, JSON limits (15MB) & router mounts
│   ├── auth.ts                     # Password hashing & HMAC session tokens
│   ├── db.ts                       # Supabase + local persistence abstraction layer
│   ├── engine.ts                   # Integer-paise splits & Direct Debt ledger math
│   ├── push.ts                     # VAPID Web Push dispatcher
│   ├── supabase.ts                 # Supabase client initialization
│   └── types.ts                    # Backend TypeScript interfaces
├── src/                            # React 19 + Vite frontend
│   ├── components/                 # UI views & modals
│   │   ├── AddExpenseModal.tsx     # Expense form, AI receipt scanner & review panel
│   │   ├── AdminPanelModal.tsx     # Admin master control panel
│   │   ├── AuthView.tsx            # Login, Register & Forgot Password screen
│   │   ├── Dashboard.tsx           # Authenticated user overview & group cards
│   │   ├── ExpenseDetailModal.tsx  # Expense breakdown & scanned receipt viewer
│   │   ├── GroupDetail.tsx         # Group balances, direct debts, expenses & chat
│   │   ├── HomePage.tsx            # Public visitor homepage & algorithm explainer
│   │   ├── Navbar.tsx              # Sticky top bar (Home/Login/Register & user menu)
│   │   ├── PaymentVerificationModal.tsx # Receiver confirmation popup for claims
│   │   ├── SettleUpModal.tsx       # Single-group settlement & UPI QR/deep link modal
│   │   └── TotalSummaryView.tsx    # Cross-group net balances & atomic net settle
│   ├── context/                    # AuthContext, NotificationContext, ThemeContext
│   ├── services/api.ts             # Typed REST API client
│   ├── utils/formatters.ts         # Currency formatters & expense categories
│   ├── App.tsx                     # Root routing & state management
│   └── types.ts                    # Frontend TypeScript interfaces
├── benchmark-performance.ts        # Financial engine benchmark script
├── test-direct-debt-system.ts      # 12-test (43-assertion) direct debt test suite
├── test-engine.ts                  # Core engine unit tests
├── server.ts                       # Unified local dev server (Express + Vite HMR)
├── vercel.json                     # Vercel static build + serverless API routing
└── package.json                    # Dependencies and npm scripts
```

---

## 🧮 How the Expense Diversification Algorithm Works

Implemented in [`server/engine.ts`](server/engine.ts) and verified by [`test-direct-debt-system.ts`](test-direct-debt-system.ts):

1. **Integer-Paise Split Conservation (`calculateSplits`):**
   - Converts all currency amounts to **integer paise** (`Math.round(amount * 100)`) before dividing.
   - Any fractional remainder (e.g., `₹100 ÷ 3 = ₹33.33, ₹33.33, ₹33.34`) is assigned deterministically so `sum(splits) === totalAmount` with zero penny loss.

2. **Proportional Multi-Payer Diversification (`computeExpenseAllocations`):**
   - Computes each participant's net contribution `diff = paid - share` in integer paise (`diff > 0` = creditor, `diff < 0` = debtor).
   - For each debtor, distributes their deficit proportionally across all creditors of that expense:
     $$\text{ideal}_{d \to c} = \frac{\text{deficit}_d \times \text{surplus}_c}{\text{totalSurplus}}$$
   - Applies the **Largest-Remainder Method** (sorting fractional remainders descending) to allocate every last paisa cleanly without exceeding any creditor's surplus or creating self-debts.

3. **Pairwise Direct Debt Consolidation (`consolidateDirectDebts`):**
   - Sums all per-expense allocations and subtracts confirmed settlements between each pair $(u_1, u_2)$:
     $$\text{net}(u_1 \to u_2) = \text{debts}(u_1 \to u_2) - \text{debts}(u_2 \to u_1)$$
   - Guarantees debts stay strictly between the real people who shared expenses — never redirected to third parties.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `v20+`
- A **Supabase** project (PostgreSQL)
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/HardikLuhar/HISAABDO-Dutch-System.git
cd HISAABDO-Dutch-System
npm install
```

### 2. Setup Supabase Database
Open your **Supabase Dashboard → SQL Editor → New Query** and run the migration scripts in [`server/migrations/`](server/migrations/) in order (`001_initial_schema.sql` through `009_drop_email_column.sql`).

### 3. Configure Environment Variables
Create a `.env` file in the root directory (see [`.env.example`](.env.example)):

```env
# Supabase (PostgreSQL Storage)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Google Gemini AI (Server-Side Receipt Scanner)
GEMINI_API_KEY=your-gemini-api-key
# Optional model override (defaults to gemini-3.5-flash-lite)
# GEMINI_MODEL=gemini-3.5-flash-lite

# Optional: Session secret & Web Push VAPID keys
# SESSION_SECRET=your-random-secret
# VAPID_PUBLIC_KEY=your-vapid-public-key
# VAPID_PRIVATE_KEY=your-vapid-private-key
```

### 4. Start the Local Development Server
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000). Express API routes and Vite HMR run together on port `3000`.

---

## ⚙️ Available Scripts & Tests

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Runs the unified Express + Vite dev server on `http://localhost:3000`. |
| `npm run build` | Builds the production frontend bundle into `dist/`. |
| `npm run lint` | Runs `tsc --noEmit` to verify strict TypeScript types across client & server. |
| `npm start` | Starts the compiled production Node server (`node dist/server.cjs`). |
| `npx tsx test-direct-debt-system.ts` | Runs the 12-test (43-assertion) Direct Debt & settlement verification suite. |
| `npx tsx test-engine.ts` | Runs core financial math unit tests. |
| `npx tsx benchmark-performance.ts` | Benchmarks split & ledger consolidation performance up to 10,000 expenses. |

---

## 🌐 Deploying on Vercel

**Production URL:** [https://hisaabdo-dutch-system.vercel.app/](https://hisaabdo-dutch-system.vercel.app/)

1. Push your code to your GitHub `main` branch.
2. Connect the repository in [Vercel](https://vercel.com/).
3. In **Vercel Project Settings → Environment Variables**, configure:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
4. Vercel automatically builds `dist/` via `vercel-build` and routes `/api/(.*)` to [`server/app.ts`](server/app.ts) using [`vercel.json`](vercel.json).

---

## 🔒 Security Highlights

- **Server-Side AI Keys:** `GEMINI_API_KEY` stays strictly on the Express backend and is never bundled into frontend code.
- **Strict Upload Guards:** Receipt scanning validates authenticated users, MIME types (`JPG`, `JPEG`, `PNG`, `WebP`), base64 structure, and decoded payload size (`<= 8 MB`).
- **Two-Step Settlement Verification:** Net payers submit claims for UPI/Cash payments across groups; debts only clear when the actual receiver confirms receipt (with overpayment and concurrency protection).
- **Minimal Data Footprint:** Zero email addresses stored or requested anywhere in the platform.

---

<div align="center">

Built with ❤️ for fair, transparent group expenses — **Hisaabdo**.

</div>
