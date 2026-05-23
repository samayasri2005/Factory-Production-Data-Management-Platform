# 📊 Production Pulse Reports (PPR)

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](https://react.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green.svg)](https://supabase.com/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646cff.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8.svg)](https://tailwindcss.com/)

An industrial-grade, data-driven management cockpit and reporting engine designed for chemical manufacturing plants, distilleries, and bio-ethanol refinery operations. This system handles complex material balances, thermodynamic power logs, fermentation readings, and tank metrics, offering plant supervisors and operators a unified, mathematically validated dashboard.

---

## 🌟 Core Highlights

*   **⚡ Reactive Data Operations:** Integrates React 18, TypeScript, and TanStack Query v5 to deliver a zero-latency form entry experience, featuring automatic input selections and real-time validation.
*   **📐 Custom Mathematical Engine:** Embeds a deterministic calculation loop for industrial calculations—deriving Fermenter Yields, Wash Distillation metrics, Water Treatment balances, and Slop/Lagoon volumes instantly.
*   **💾 Smart Database Backup & Restore:** Features an automated, non-destructive snapshot mechanism. Before overriding existing records, PPR duplicates data to a virtual 1900-era namespace within Supabase, permitting seamless recovery.
*   **🏭 Plant Off-Day Continuity:** Automates data inheritance during plant shutdowns, copying previous closing balances to open balances while resetting active production and sales to zero.
*   **🎨 Visual PDF Report Designer:** Features an interactive drag-and-drop canvas layout designer, letting managers build custom shift report layouts, adjust sizing/alignment, and render PDF exports with absolute coordinate mapping.
*   **📊 Dynamic Historical Analytics:** Renders timeline progressions of yield efficiency, coal/bagasse balances, power outputs, and quality controls using interactive Recharts components.

---

## ⚙️ Architecture & Technology Stack

The application is architected as a serverless Single Page Application (SPA) backed by a managed relational database:

```
┌────────────────────────────────────────────────────────────────────────┐
│                          Vite React Client                             │
│  ┌───────────────────────┐  ┌─────────────────┐  ┌──────────────────┐  │
│  │    React Hook Form    │  │  Shadcn & Radix │  │  Recharts Engine │  │
│  └───────────┬───────────┘  └────────┬────────┘  └────────┬─────────┘  │
│              │                       │                    │            │
└──────────────┼───────────────────────┼────────────────────┼────────────┘
               │                       │                    │
               ▼                       ▼                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        TanStack Query Cache Layer                      │
│     Ensures data continuity, handles mutation queuing & invalidation  │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │  Supabase API (HTTPS)
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                          Supabase Backend                              │
│  ┌───────────────────────┐  ┌─────────────────┐  ┌──────────────────┐  │
│  │   Supabase Auth (JWT) │  │  PostgreSQL DB  │  │ Row-Level Safety │  │
│  └───────────────────────┘  └─────────────────┘  └──────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

### Technical Stack
*   **Frontend Core:** React 18 (TypeScript), Vite
*   **State & Queries:** TanStack Query v5 (React Query), Context API (Auth state)
*   **Form Management:** React Hook Form + Zod Schema Validation
*   **Visual Elements:** Tailwind CSS, shadcn/ui primitives, Radix UI Icons, Lucide React
*   **Data Storage:** Supabase Cloud (PostgreSQL)
*   **PDF Compiler:** jsPDF (Client-side layout compilation & coordinate rendering)
*   **Analytics Engine:** Recharts (SVG Responsive Charts)

---

## 📁 Project Structure

```
├── supabase/                     # Supabase Database Migrations & Configurations
│   └── migrations/               # SQL DDL Scripts (indexes, table constraints)
├── src/
│   ├── components/               # React UI Components
│   │   ├── forms/                # Sub-sections of the Data Entry Form
│   │   ├── production/           # Industrial specific components (readings, tanks)
│   │   ├── ui/                   # Reusable shadcn/ui design primitives
│   │   └── VisualPDFDesigner.tsx # Visual PDF drag-and-drop report layout editor
│   ├── hooks/                    # Reusable React Hooks & Custom Logics
│   │   ├── useAuth.tsx           # Supabase Session and User Context
│   │   ├── useProductionData.tsx # Queries/Mutations for PostgreSQL data sync
│   │   └── useProductionCalculations.tsx # Industrial equations & calculations
│   ├── integrations/             # Database Client Configurations
│   │   └── supabase/             # Client instances and generated Types
│   ├── types/                    # Domain-specific TypeScript Interfaces
│   ├── pages/                    # Main routing layouts (Index & NotFound)
│   ├── App.tsx                   # Main Routing and Providers definition
│   └── main.tsx                  # Web entry point
├── package.json                  # Dependencies configuration
└── tailwind.config.ts            # Design tokens & layout variables configuration
```

---

## 🔧 Database Schema Outline

### Core Table: `production_entries`
The database stores all metrics within a primary wide table, ensuring fast query lookups on structured timelines. Key columns include:
*   **Metadata:** `id` (UUID), `user_id` (UUID reference), `date` (Text index), `timestamp` (Time), `plant_off` (Boolean).
*   **Position Levels & Tanks:** `cv1`, `cv2`, `cv3`, `pf1`, `pf2`, `pf3`, `f1` to `f6`, `wht` (Numeric dips).
*   **Molasses Storage:** `molasses_storage_tank1`, `molasses_storage_tank2`, `molasses_day_tank`, `molasses_receiving_tank` (Metric Tons).
*   **Production Statistics:** `production_ena`, `production_is`, `production_eth` (BL), `production_yield` (%), `production_wash_dist` (KL).
*   **Material Balance:** Fuel inputs including `coal_ob`, `coal_rec`, `coal_cons`, `coal_cb`, `bagasse_ob/cb`, and `bhy_ob/cb`.
*   **Calculated Output Archives:** Generated fields like `fermenter_total`, `lagoon_slop_final_result`, and `position_levels_final_output` to guarantee reporting audits do not rely on local frontend logic.

---

## 🏃 Setup & Local Development

### 1. Prerequisites
*   Node.js (version 18 or above)
*   Supabase Account

### 2. Install Dependencies
```bash
# Clone the repository
git clone https://github.com/your-username/production-pulse-reports.git

# Navigate into project workspace
cd production-pulse-reports

# Install node dependencies
npm install
```

### 3. Setup Database Migrations
1.  Log in to your **Supabase Dashboard**.
2.  Navigate to the **SQL Editor**.
3.  Open and execute the schema initialization scripts found in:
    *   [MIGRATION_FIX_ALL_COLUMNS.sql](file:///Users/srivarun/Downloads/Deployed%20Working%20Websites/5th%20-%20October/production%20data%20testing%20/MIGRATION_FIX_ALL_COLUMNS.sql)
    *   [plant_off_migration.sql](file:///Users/srivarun/Downloads/Deployed%20Working%20Websites/5th%20-%20October/production%20data%20testing%20/plant_off_migration.sql)
    *   [ARCHIVE_MIGRATION.md](file:///Users/srivarun/Downloads/Deployed%20Working%20Websites/5th%20-%20October/production%20data%20testing%20/ARCHIVE_MIGRATION.md) (Sql details)

### 4. Configure Environment Variables
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 5. Launch Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🚢 Deployment (Static Hosting)

PPR builds as a static bundle and can be deployed instantly to Vercel, Netlify, or AWS Amplify:
```bash
# Build the production bundle
npm run build

# Preview the built application locally
npm run preview
```
Ensure your hosting platform has the matching `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` variables injected into its settings.

---

## 💡 AI-Assisted Development Narrative

This platform was developed using a rapid developer-agent paradigm (Claude-driven iterations). Large Language Models were leveraged to:
1.  **Draft Migration DDLs:** Autogenerate Postgres columns and indexing SQL commands to support more than 100 industrial fields.
2.  **Scaffold Complex Forms:** Build grid-aligned shadcn layouts that accommodate extensive inputs while maintaining visual harmony on mobile screens.
3.  **Synthesize Math Logic:** Convert custom chemical equations (e.g. volumetric conversion factors, absolute differences) into stable React hooks.
4.  **Enforce Safe Schema Mapping:** Ensure that TypeScript type definitions correctly correspond to nullable/non-nullable values inside the Supabase client wrapper.

---
