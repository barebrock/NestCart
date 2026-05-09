# NestCart (MenuWise)

Meal planning and supply management for A Blessed Nest group homes.

## What It Does

Plan meals for Cashman, Bellair, and Grandview — auto-generate shopping lists with correct quantities for each house's headcount. Staff can check off items while shopping and log deliveries on their phones.

## Tech Stack

- **Next.js 14** (App Router) — UI + API in one codebase
- **SQLite + better-sqlite3** — single-file database, zero config
- **Tailwind CSS** — mobile-first, big tap targets for kitchen use
- **PWA** — installable on phones, works offline

## Prerequisites

- **Node.js 18+** (20+ recommended)
- **npm** (comes with Node.js)

## Setup

```bash
# 1. Clone the repo
git clone https://github.com/barebrock/NestCart.git
cd NestCart

# 2. Install dependencies
npm install

# 3. Initialize the database
node scripts/init-db.mjs

# 4. Seed with sample data (3 houses, 70 ingredients, 21 recipes)
node scripts/seed.mjs

# 5. Start the dev server
npm run dev
```

Open **http://localhost:3002** in your browser (or your phone on the same network).

## Production Build

```bash
npm run build
npm run start
```

The app runs on port 3002 by default. Change it in `package.json` (`next dev -p YOUR_PORT`).

## Workflow

1. **Add recipes** to the library with per-serving ingredient quantities
2. **Plan meals** for the week — pick a house, select meals for each day
3. **Activate the plan** — generates a shopping list with total quantities for that house's headcount
4. **Go shopping** — check off items, adjust quantities, add/remove items as needed
5. **Log delivery** — record what was delivered to which house

## File Structure

```
nestcart/
├── app/                    # Next.js pages + API routes
│   ├── page.js             # Dashboard
│   ├── houses/page.js      # House management
│   ├── recipes/page.js     # Recipe library
│   ├── plan/page.js        # Meal planner
│   ├── shopping/page.js    # Shopping list (editable)
│   ├── deliveries/page.js  # Delivery logger
│   └── api/                # REST API endpoints
├── lib/
│   └── db.mjs              # Database layer (all queries)
├── scripts/
│   ├── init-db.mjs         # Create database tables
│   └── seed.mjs            # Seed sample data
├── data/
│   └── nestcart.db         # SQLite database (created on init)
└── components/
    └── Nav.jsx             # Bottom navigation bar
```

## Notes

- The database file lives in `data/nestcart.db` — back it up like any important file
- No authentication yet — all staff share access. Add auth later if needed.
- Headcount per house is editable in the Houses page.
