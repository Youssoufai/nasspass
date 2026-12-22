# NassPass

Visitor registration and access management for the National Assembly Complex, Abuja.
Prototype built with Next.js (App Router, JavaScript), Tailwind CSS and Lucide icons.
All names, phone numbers and records are fictional.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (Vercel-compatible)
```

Demo accounts (password `nasspass`, or click an account on the sign-in page):

| Role | Account | Scope |
|---|---|---|
| Legislative staff | Aisha Bello — `a.bello@nasspass.demo` | Office of Sen. Halima Abdulkadir |
| Security officer | Sgt. Musa Danjuma — `m.danjuma@nasspass.demo` | Main Gate (Gate A) |
| Administrator | Engr. Tobi Adewale — `t.adewale@nasspass.demo` | Whole system |

## Demonstration walkthrough

1. Sign in as **Aisha Bello** → *Register Visitor*. Use **Fill demo visitor** and submit, three times.
2. Sign out, sign in as **Sgt. Musa Danjuma**. The three visitors are on *Overview* and *Expected Visitors*.
3. Type `Nwosu` in the search box → **Find & verify** (or *Verify Visitor*).
4. Select the record, choose the ID type, enter the last 4 digits, tick the confirmation.
5. **Approve entry & issue pass**. The pass opens with a unique number (`NASS-YYMMDD-NNNN`); print it.
6. Later: *Active Visits* → **Check out** → confirm the pass was returned.
7. The visit is listed under *Visit History* (staff and security) and every step is in the admin *Audit Logs*.

Data lives in the browser's `localStorage` and reseeds each new day. *Settings → Reset demo data*
(or the link on the sign-in page) restores the starting state.

Rules worth showing: a cancelled registration cannot be admitted; a visitor registered for another
post or another day is refused with a reason; the officer cannot admit until the identity checklist is complete.

## Analytics

Page views are tracked with [Vercel Web Analytics](https://vercel.com/docs/analytics) (`<Analytics />` in `app/layout.js`).
Enable it in the Vercel dashboard under **Project → Analytics**; data appears after the next deployment.
It only reports from Vercel deployments and does nothing locally.

## Structure

```
app/                      routes: / (sign-in), /staff/*, /security/*, /admin/*
components/ui/            design system: Button, Badge, Panel, Field, Modal, Table, Toast, Logo
components/layout/        AppShell (role guard, sidebar, top bar) and navigation config
components/visitors/      VisitorForm, VisitorTable, VisitorPass (printable), VisitTimeline
components/charts/        ColumnChart, BarList
components/screens/       one file per screen, grouped by role
lib/domain.js             business rules: register, update, cancel, admit, check out, admin changes
lib/permissions.js        role → permission matrix and record visibility
lib/store.js              React context store (localStorage persistence)
lib/seed.js               fictional sample data
supabase/schema.sql       PostgreSQL schema, row-level security and admission functions
```

## Moving to Supabase

Screens only read from `useStore()` and write through `actions.*`, which call the rules in
`lib/domain.js`. To go live:

1. Apply `supabase/schema.sql` to a Supabase project; copy `.env.example` to `.env.local` and fill it in.
2. Replace `load()`/`commit()` in `lib/store.js` with Supabase queries, and sign-in with Supabase Auth.
3. Call the `admit_visitor` and `check_out_visitor` Postgres functions for security actions,
   so the server enforces the same rules as `lib/domain.js` and writes the audit log.
