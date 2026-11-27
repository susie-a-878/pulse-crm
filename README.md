<h1 align="center">Pulse CRM</h1>

<p align="center">
  <b>A modern sales CRM: drag-and-drop pipeline, contacts, tasks and a live revenue dashboard.</b><br/>
  Built with React, TypeScript, Tailwind CSS and Supabase (the same stack Lovable apps ship with).
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth%20%2B%20RLS-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/license-MIT-ff3d77?style=flat-square" alt="MIT license" />
</p>

![Pulse CRM dashboard](docs/screenshots/dashboard.png)

## ✨ Features

- **Live dashboard**: pipeline value, revenue won, win rate and average deal size, plus a 6-month revenue chart and deals-per-stage breakdown. Everything recalculates the moment a deal moves.
- **Drag-and-drop pipeline**: a Kanban board across Lead → Qualified → Proposal → Negotiation → Won / Lost. Drop a card and it saves instantly (optimistic UI with automatic rollback if the save fails).
- **Deals table**: search across deals, contacts and companies, filter by stage, sort by value, close date or name, and edit or delete with confirmation.
- **Contacts**: a searchable directory with a detail panel showing company, email, phone, linked deals and lifetime won value.
- **Tasks**: follow-ups linked to deals, with due dates, "today" and overdue highlighting, and one-click completion.
- **Auth & security**: Supabase email/password auth. Postgres **Row Level Security** means each user only ever reads and writes their own rows.
- **Demo mode**: with no Supabase keys, the app runs entirely in the browser with realistic sample data (great for previews and portfolio demos).
- **CSV export**: download your deals for reporting.
- **Responsive**: sidebar layout on desktop, compact menu on mobile.

## 📸 Screenshots

| Pipeline | Deals |
|---|---|
| ![Pipeline board](docs/screenshots/pipeline.png) | ![Deals table](docs/screenshots/deals.png) |
| **Contacts** | **Tasks** |
| ![Contacts](docs/screenshots/contacts.png) | ![Tasks](docs/screenshots/tasks.png) |

<p align="center"><img src="docs/screenshots/mobile.png" width="260" alt="Mobile view" /></p>

## 🧰 Tech stack

| Layer | Choice |
|---|---|
| UI | React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui-style components, lucide-react icons |
| Charts | Hand-built SVG (smooth area chart and stage bars), with no chart library |
| Data | Supabase (Postgres + Auth), Row Level Security, SQL migration included |
| State | React context with optimistic updates and rollback on error |
| Tooling | Vite 6 |

## 🚀 Getting started

```bash
git clone https://github.com/susie-a-878/pulse-crm.git
cd pulse-crm
npm install
npm run dev
```

Open http://localhost:5173. With no environment variables set, Pulse CRM starts in **demo mode** with sample data saved in your browser.

### Connect Supabase (production mode)

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql). It creates the `contacts`, `deals` and `tasks` tables, indexes, a trigger that stamps `closed_at` when a deal is won or lost, and RLS policies.
3. Copy `.env.example` to `.env.local` and fill in your project URL and anon key:

   ```bash
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

4. Restart `npm run dev`. You'll get a sign-in / sign-up screen, and every user gets their own private workspace.

## 🗂️ Project structure

```
src/
├── App.tsx                 # Auth gate, hash routing, error toast
├── components/
│   ├── Layout.tsx          # Sidebar, mobile menu, demo banner
│   ├── charts.tsx          # SVG revenue chart + stage bars
│   ├── forms.tsx           # Deal & contact forms with validation
│   ├── TaskList.tsx        # Task list with inline add/complete
│   └── ui.tsx              # Button, Input, Card, Modal, Badge, Avatar…
├── lib/
│   ├── auth.tsx            # Supabase auth context
│   ├── crm-store.tsx       # App state + optimistic mutations
│   ├── metrics.ts          # KPI and chart calculations
│   ├── repository.ts       # Supabase + local demo storage adapters
│   ├── seed.ts             # Demo data (dates relative to today)
│   ├── supabase.ts         # Client (null → demo mode)
│   └── types.ts            # Domain types & stage metadata
└── pages/                  # Dashboard, Pipeline, Deals, Contacts, Tasks, Settings, Login
supabase/migrations/001_init.sql
```

## 🏗️ How it works

- **Repository pattern**: the UI talks to a single `Repository` interface. `supabaseRepository` uses Postgres, and `localRepository` uses `localStorage`. The app picks one automatically depending on whether Supabase keys are present.
- **Optimistic updates**: every create, edit, delete and drag updates the screen immediately, then persists. If the backend rejects a change, the previous state is restored and an error toast explains why.
- **Security in the database**: RLS policies (`user_id = auth.uid()`) enforce data isolation in Postgres itself, not just in the frontend.

## 🛣️ Roadmap

- Email & calendar sync for activities
- Team workspaces with roles
- Deal notes and file attachments (Supabase Storage)
- Stripe billing for a hosted SaaS version

## 👩‍💻 Author

**Susie A**, Lovable Expert & Full-Stack Developer · [Upwork](https://www.upwork.com/freelancers/~01704496b02d126ac8) · [GitHub](https://github.com/susie-a-878)

Need a CRM, dashboard or SaaS MVP like this built or fixed? [Get in touch on Upwork](https://www.upwork.com/freelancers/~01704496b02d126ac8).

## 📄 License

[MIT](LICENSE) © 2026 Susie A
