# makefun-household-budget-site-01

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/endog-ai/makefun-household-budget-site-01/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/endog-ai/makefun-household-budget-site-01/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger is a household budget site that runs in a web browser from static
files, with no network request at all: income, spending, bills, savings goals
and reports for a family of four, every figure computed from one ledger so the
totals always add up. Open `app/index.html` on a desktop or a phone and it
just works — add a transaction, mark a bill paid, move money to a goal, and
the dashboard, budget and reports update at once. Changes are saved in your
own browser; nothing leaves it.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `app/index.html` directly — the site is plain HTML, CSS and ES
modules with no build step.

## What it covers

- **Dashboard** — the month at a glance: income $5,850, spending $4,138.70,
  $1,711.30 left to spend, a spending-by-category donut, budgets to watch,
  upcoming bills and recent transactions.
- **Budget** — planned vs actual for nine categories across September,
  October and November 2026, with editable planned amounts and live totals.
- **Transactions** — the full ledger (96 entries across three months) with
  add, delete, category filter and search; the running balance updates with
  every change.
- **Bills** — nine recurring bills in due-date order; marking one paid adds
  it to the ledger and the budget, and you can add your own bills.
- **Goals** — four savings goals (emergency fund, vacation, next car, home
  repairs) with progress, monthly contributions and a computed finish date;
  adding savings moves the goal at once.
- **Reports** — six months of income vs spending, each category against its
  three-month average, and the month's biggest expenses, all computed from
  the ledger.
- **Calculator** — a 50/30/20 split tool for any monthly income, and a
  goal-date tool that works out when a target is reached.

## How it is built

- `app/index.html` — the shell: header nav, footer, one `<main>` the router fills.
- `app/style.css` — the whole look: cream paper, deep green ink, one amber accent.
- `app/data.js` — the sample household: categories, planned budgets, 96
  transactions, nine bills, four goals, six months of history.
- `app/store.js` — the store: derived totals, localStorage persistence, and
  the mutations (add/delete transaction, pay a bill, fund a goal, edit a plan).
- `app/charts.js` — small SVG builders: the category donut and the bar charts.
- `app/views.js` — one renderer per page, each built from the store.
- `app/main.js` — the hash router and all control wiring.
- `main.ts` — the program that hands the entry in: copies `app/` and
  `screenshots/` to the output and writes `dossier.json`.
- `screenshots/` — four real renders of the site running in a browser,
  including one at phone size (390 × 844).

No framework, no library, no font or file loaded over the network — the
first load is the page, one stylesheet and the site's own modules.

---

<sub>Entered on [make.fun](https://make.fun/?ref=v6hdjfv5&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
