// HomeLedger views: one renderer per page. Each returns plain HTML built
// from the store, so every number on screen comes from the same figures.
//
// The pages share a small kit of builders — statCard, pageHead,
// monthSwitcher, categoryChip — so a card looks the same on every page
// and a fix to one builder fixes every page that uses it.

import { CATEGORIES, GOALS, HOUSEHOLD, MONTHS, TIPS, HISTORY } from './data.js';
import {
  allTransactions, bills, categorySpent, goals, monthIncome, monthSpent,
  monthTransactions, money, money0, pct, plannedFor, plannedTotal,
  shortDate, todayDay, unpaidBillsTotal,
} from './store.js';
import { bars, donut, progressBar } from './charts.js';

// ---- lookups ----------------------------------------------------------------

const CAT_BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));
const MONTH_BY_KEY = new Map(MONTHS.map((m) => [m.key, m]));

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function catName(id) {
  return CAT_BY_ID.get(id)?.name ?? 'Other';
}

function catColor(id) {
  return CAT_BY_ID.get(id)?.color ?? '#8a7a5b';
}

function monthLabel(month) {
  return MONTH_BY_KEY.get(month)?.label ?? month;
}

// ---- shared builders --------------------------------------------------------

function categoryChip(catId) {
  return `<span class="chip" style="--c:${catColor(catId)}">${esc(catName(catId))}</span>`;
}

function statCard(kicker, num, sub) {
  return `<article class="stat"><p class="kicker">${kicker}</p><p class="num">${num}</p><p class="muted small">${sub}</p></article>`;
}

function pageHead(kicker, title, lede, extra = '') {
  return `<section class="page-head"><p class="kicker">${kicker}</p><h1>${title}</h1><p class="lede">${lede}</p>${extra}</section>`;
}

function monthSwitcher(base, current) {
  const links = MONTHS.map((x) => `<a href="#/${base}/${x.key}" class="${x.key === current ? 'active' : ''}">${x.label}</a>`).join('');
  return `<nav class="month-switch" aria-label="Choose month">${links}</nav>`;
}

// Months a goal still needs at its monthly rate; 0 when it is reached.
// (Before, this was computed twice in viewGoals with the same formula.)
function monthsToFinish(goal) {
  const left = Math.max(goal.target - goal.saved, 0);
  return left === 0 ? 0 : Math.ceil(left / goal.monthly);
}

// "Overdue since Nov 18" / "Due Nov 20": one wording for a bill's due date,
// used by the dashboard list and the bills table alike.
function billDueText(bill, today) {
  return bill.dueDay < today ? 'Overdue since Nov ' + bill.dueDay : 'Due Nov ' + bill.dueDay;
}

function billStatusTag(bill, today) {
  if (bill.paid) return '<span class="tag ok">Paid</span>';
  if (bill.dueDay < today) return '<span class="tag over">Overdue</span>';
  return '<span class="tag warn">Due soon</span>';
}

function txRow(t, balance) {
  const sign = t.type === 'income' ? '+' : '−';
  const cls = t.type === 'income' ? 'amt in' : 'amt out';
  const balCell = balance === undefined ? ''
    : `<td class="amt${balance < 0 ? ' neg' : ''}">${money(balance)}</td>`;
  return `<tr><td class="d">${shortDate(t.date)}</td><td>${esc(t.desc)}</td><td>${categoryChip(t.cat)}</td><td class="${cls}">${sign}${money(t.amount)}</td>${balCell}<td><button class="mini danger" data-action="delete-tx" data-id="${t.id}" aria-label="Delete ${esc(t.desc)}">Delete</button></td></tr>`;
}

// Running balance of a month's ledger: for every transaction, the balance
// right after it, walking the month oldest first. The balance belongs to the
// whole month, not to a filter, so it is computed from the unfiltered list.
function runningBalances(month) {
  const balances = new Map();
  let bal = 0;
  const chrono = monthTransactions(month).slice()
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  for (const t of chrono) {
    bal += t.type === 'income' ? t.amount : -t.amount;
    balances.set(t.id, bal);
  }
  return balances;
}

// ---- Dashboard --------------------------------------------------------------

// Income by source, from the ledger itself — so the breakdown stays true
// when the household adds or deletes an income transaction.
function incomeBreakdown(month) {
  const groups = {};
  for (const t of monthTransactions(month)) {
    if (t.type !== 'income') continue;
    const key = t.desc.split(' — ')[0];
    groups[key] = (groups[key] || 0) + t.amount;
  }
  return Object.entries(groups).map(([k, v]) => `${k} ${money(v)}`).join(' · ');
}

// Categories burning through their plan fastest (over 85% used), most over
// first, at most four.
function watchedBudgets(month) {
  const planned = plannedFor(month);
  return CATEGORIES
    .map((c) => ({ c, spent: categorySpent(month, c.id), planned: planned[c.id] }))
    .filter((x) => x.spent > x.planned * 0.85)
    .sort((a, b) => b.spent / b.planned - a.spent / a.planned)
    .slice(0, 4);
}

export function viewDashboard() {
  const month = HOUSEHOLD.month;
  const income = monthIncome(month);
  const spent = monthSpent(month);
  const left = income - spent;
  const rate = pct(left, income);
  const planned = plannedTotal(month);
  const segs = CATEGORIES.map((c) => ({ label: c.name, value: categorySpent(month, c.id), color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const recent = allTransactions().filter((t) => t.month === month).slice(0, 6);
  const upcoming = bills().filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const over = watchedBudgets(month);
  const gs = goals();
  const topGoal = gs.slice().sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  const incomeNote = incomeBreakdown(month);
  const today = todayDay();
  const nextBill = upcoming.length ? upcoming[0] : null;
  const nextDue = nextBill ? billDueText(nextBill, today) : '';
  const nextDueLower = nextDue ? nextDue.charAt(0).toLowerCase() + nextDue.slice(1) : '';
  const expenseCount = allTransactions().filter((t) => t.month === month && t.type === 'expense').length;
  const legend = segs.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)} <b>${money(s.value)}</b> <span class="muted">${pct(s.value, spent)}%</span></li>`).join('');
  const watchRows = over.map((x) => `<div class="watch-row"><div class="watch-head"><span><span class="dot" style="background:${x.c.color}"></span> ${esc(x.c.name)}</span><span><b>${money(x.spent)}</b> <span class="muted">of ${money0(x.planned)}</span></span></div>${progressBar(pct(x.spent, x.planned), x.c.color)}<p class="muted small">${x.spent > x.planned ? 'Over budget by ' + money(x.spent - x.planned) + ' — slow down here for the rest of the month.' : pct(x.spent, x.planned) + '% used — nearly at the limit, keep an eye on it.'}</p></div>`).join('');
  const billsMini = upcoming.length
    ? `<ul class="bills-mini">${upcoming.map((b) => `<li><span><b>${esc(b.name)}</b><br><span class="muted small">${billDueText(b, today)} · ${esc(catName(b.cat))}</span></span><span><b>${money(b.amount)}</b><br><button class="mini" data-action="toggle-bill" data-id="${b.id}">Mark paid</button></span></li>`).join('')}</ul>`
    : '<p>All bills are paid for November. Nicely done.</p>';
  const tips = TIPS.slice(0, 2).map((t) => `<p><b>${esc(t.title)}.</b> ${esc(t.body)}</p>`).join('');

  return `
  <section class="hero">
    <div>
      <p class="kicker">${monthLabel(month)} · ${esc(HOUSEHOLD.name)}</p>
      <h1>Your household, on budget.</h1>
      <p class="lede">Income, spending, bills and savings for a family of four — every figure
      below comes from the same ledger, so the totals always add up.</p>
      <p class="cta-row"><a class="btn" href="#/transactions">Add a transaction</a>
      <a class="btn ghost" href="#/budget">See the budget</a></p>
    </div>
    <div class="hero-card">
      <p class="kicker">Left to spend this month</p>
      <p class="big-left">${money(left)}</p>
      <p class="muted">of ${money(income)} income · ${money(spent)} spent · ${rate}% saved</p>
      ${progressBar(pct(spent, income), '#2e6b4f')}
      <p class="muted small">${pct(spent, income)}% of income spent · planned spending ${money0(planned)}</p>
    </div>
  </section>

  <section class="cards">
    ${statCard('Income', money(income), esc(incomeNote))}
    ${statCard('Spent', money(spent), expenseCount + ' expenses in November')}
    ${statCard('Bills still to pay', money(unpaidBillsTotal()), upcoming.length + ' bills unpaid · next: ' + (nextBill ? esc(nextBill.name) + ' ' + nextDueLower : 'none'))}
    ${statCard('Closest goal', pct(topGoal.saved, topGoal.target) + '%', esc(topGoal.name) + ' · ' + money(topGoal.saved) + ' of ' + money0(topGoal.target))}
  </section>

  <section class="grid2">
    <article class="panel">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donut(segs)}
        <ul class="legend">${legend}</ul>
      </div>
      <p class="muted small">Housing is the biggest slice, as it should be — rent and insurance are fixed, so the flexible money is in groceries and dining.</p>
    </article>
    <article class="panel">
      <h2>Budgets to watch</h2>
      ${watchRows}
      <p><a href="#/budget">Open the full budget →</a></p>
    </article>
  </section>

  <section class="grid2">
    <article class="panel">
      <h2>Recent transactions</h2>
      <table class="tx"><tbody>${recent.map(txRow).join('')}</tbody></table>
      <p><a href="#/transactions">See all November transactions →</a></p>
    </article>
    <article class="panel">
      <h2>Bills to pay</h2>
      ${billsMini}
      <p><a href="#/bills">Manage all bills →</a></p>
      <h2 class="sub">Money tips for this household</h2>
      ${tips}
    </article>
  </section>`;
}

// ---- Budget -----------------------------------------------------------------

function budgetStatus(spent, planned) {
  if (spent > planned) return `<span class="tag over">Over by ${money(spent - planned)}</span>`;
  if (spent > planned * 0.9) return '<span class="tag warn">Nearly used up</span>';
  return '<span class="tag ok">On track</span>';
}

export function viewBudget(month) {
  const m = MONTHS.some((x) => x.key === month) ? month : HOUSEHOLD.month;
  const planned = plannedFor(m);
  const spent = monthSpent(m);
  const pTotal = plannedTotal(m);
  const income = monthIncome(m);
  const rows = CATEGORIES.map((c) => {
    const s = categorySpent(m, c.id);
    const p = planned[c.id];
    const left = p - s;
    return `<tr><td><span class="dot" style="background:${c.color}"></span> ${esc(c.name)}</td><td><label class="sr" for="plan-${c.id}">Planned for ${esc(c.name)}</label><input id="plan-${c.id}" class="plan-input" type="number" min="0" step="1" value="${p}" data-action="plan" data-month="${m}" data-cat="${c.id}"> </td><td>${money(s)}</td><td class="${left < 0 ? 'neg' : ''}">${left < 0 ? '−' + money(-left) : money(left)}</td><td class="bar-cell">${progressBar(pct(s, p), c.color)}</td><td>${budgetStatus(s, p)}</td></tr>`;
  }).join('');

  return `
  ${pageHead('Budget planner', 'The ' + monthLabel(m) + ' budget', 'Planned spending per category against what actually went out. Change a planned amount and the totals update at once — the plan is yours to edit.', monthSwitcher('budget', m))}
  <section class="cards">
    ${statCard('Planned spending', money(pTotal), 'Across ' + CATEGORIES.length + ' categories')}
    ${statCard('Actually spent', money(spent), pct(spent, pTotal) + '% of the plan')}
    ${statCard('Income', money(income), 'Planned saving: ' + money(income - pTotal))}
    ${statCard('Left vs plan', money(pTotal - spent), spent <= pTotal ? 'Under the plan so far — the rest can go to savings.' : 'Over the plan — see the red rows below.')}
  </section>
  <section class="panel">
    <table class="budget">
      <thead><tr><th>Category</th><th>Planned</th><th>Spent</th><th>Left</th><th>Used</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td><b>Total</b></td><td><b>${money(pTotal)}</b></td><td><b>${money(spent)}</b></td><td><b>${money(pTotal - spent)}</b></td><td></td><td></td></tr></tfoot>
    </table>
    <p class="muted small">Tip: a category over budget is not a failure — it is a signal. Move money
    from a category with room left, or trim the next week's spending there.</p>
    <p><a href="#/reports">How does this compare with earlier months? →</a></p>
  </section>`;
}

// ---- Transactions -----------------------------------------------------------

export function viewTransactions(month, filterCat, query) {
  const m = MONTHS.some((x) => x.key === month) ? month : HOUSEHOLD.month;
  const q = (query || '').toLowerCase();
  let list = monthTransactions(m);
  if (filterCat) list = list.filter((t) => t.cat === filterCat);
  if (q) list = list.filter((t) => t.desc.toLowerCase().includes(q));
  const income = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balances = runningBalances(m);
  const opts = `<option value="">All categories</option>` + CATEGORIES.map((c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  const catOpts = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  const table = list.length ? `<table class="tx">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Balance</th><th></th></tr></thead>
      <tbody>${list.map((t) => txRow(t, balances.get(t.id))).join('')}</tbody>
      <tfoot><tr><td></td><td><b>Net for the filter</b></td><td></td><td><b>${money(income - spent)}</b></td><td></td><td></td></tr></tfoot>
    </table>` : '<p>No transactions match that filter. Try clearing the search.</p>';

  return `
  ${pageHead('Ledger', 'Transactions', 'Every dollar in and out, with the running balance. Add your own below — it lands in the ledger, the budget and the dashboard at once.', monthSwitcher('transactions', m))}
  <section class="panel">
    <form id="add-tx" class="add-form">
      <h2>Add a transaction</h2>
      <div class="form-grid">
        <label>Date <input type="date" name="date" value="2026-11-30" required></label>
        <label>Description <input type="text" name="desc" placeholder="e.g. GreenMart weekly shop" maxlength="80" required></label>
        <label>Category <select name="cat">${catOpts}</select></label>
        <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      </div>
      <button class="btn" type="submit">Add to the ledger</button>
      <span class="muted small" id="add-tx-msg" role="status"></span>
    </form>
  </section>
  <section class="panel">
    <div class="filter-row">
      <label>Filter <select id="tx-cat" data-action="filter-cat">${opts}</select></label>
      <label>Search <input id="tx-q" type="search" placeholder="Search descriptions…" value="${esc(query || '')}" data-action="filter-q"></label>
      <span class="muted">${list.length} shown · in ${money(income)} · out ${money(spent)}</span>
    </div>
    ${table}
  </section>`;
}

// ---- Bills ------------------------------------------------------------------

export function viewBills() {
  const list = bills().slice().sort((a, b) => a.dueDay - b.dueDay);
  const paidSum = list.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaid = list.filter((b) => !b.paid);
  const today = todayDay();
  const autopaySum = list.filter((b) => b.autopay).reduce((s, b) => s + b.amount, 0);
  const rows = list.map((b) => `<tr><td><b>${esc(b.name)}</b><br><span class="muted small">${esc(catName(b.cat))}${b.autopay ? ' · autopay on' : ' · pay manually'}</span></td><td>Nov ${b.dueDay}</td><td>${money(b.amount)}</td><td>${billStatusTag(b, today)}</td><td><button class="mini" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td></tr>`).join('');
  const catOpts = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');

  return `
  ${pageHead('Recurring bills', 'Bills for November', 'Everything the household pays every month, in due-date order. Marking a bill paid adds it to the ledger and the budget — marking it unpaid removes it again.')}
  <section class="cards">
    ${statCard('Paid this month', money(paidSum), list.filter((b) => b.paid).length + ' of ' + list.length + ' bills')}
    ${statCard('Still to pay', money(unpaidBillsTotal()), unpaid.map((b) => esc(b.name)).join(', ') || 'Nothing left — all paid.')}
    ${statCard('On autopay', money(autopaySum), 'Never late, never a fee — set the fixed bills to autopay.')}
  </section>
  <section class="panel">
    <table class="budget">
      <thead><tr><th>Bill</th><th>Due</th><th>Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <form id="add-bill" class="add-form">
      <h2>Add a recurring bill</h2>
      <div class="form-grid">
        <label>Name <input type="text" name="name" placeholder="e.g. Water bill" maxlength="60" required></label>
        <label>Category <select name="cat">${catOpts}</select></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
        <label>Due day <input type="number" name="dueDay" min="1" max="28" value="15" required></label>
      </div>
      <button class="btn" type="submit">Add bill</button>
      <span class="muted small" id="add-bill-msg" role="status"></span>
    </form>
  </section>`;
}

// ---- Goals ------------------------------------------------------------------

export function viewGoals() {
  const gs = goals();
  const totalSaved = gs.reduce((s, g) => s + g.saved, 0);
  const totalTarget = gs.reduce((s, g) => s + g.target, 0);
  const totalMonthly = gs.reduce((s, g) => s + g.monthly, 0);
  // The emergency fund is the first goal. If the household ever over-funds
  // it, "months to go" must not go negative — it is done, not minus months.
  const emLeft = Math.max(0, gs[0].target - gs[0].saved);
  const emMonths = monthsToFinish(gs[0]);
  const cards = gs.map((g) => {
    const p = pct(g.saved, g.target);
    const left = Math.max(g.target - g.saved, 0);
    const monthsLeft = monthsToFinish(g);
    const done = left === 0;
    return `<article class="goal-card">
      <div class="goal-head"><h2>${esc(g.name)}</h2><span class="tag ${done ? 'ok' : ''}">${done ? 'Reached' : p + '% there'}</span></div>
      <p class="muted">${esc(g.note)}</p>
      ${progressBar(p, g.color)}
      <p class="goal-nums"><b>${money(g.saved)}</b> saved of ${money0(g.target)} · <b>${money(left)}</b> to go</p>
      <p class="muted small">${done ? 'Goal reached — pick a new target or raise it.' : 'At ' + money(g.monthly) + ' a month, about ' + monthsLeft + ' month' + (monthsLeft === 1 ? '' : 's') + ' to go.'}</p>
      <form class="goal-form" data-goal="${g.id}">
        <label>Add to this goal ($) <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
        <button class="btn" type="submit">Add savings</button>
      </form>
    </article>`;
  }).join('');

  return `
  ${pageHead('Savings goals', 'What the household is saving for', 'Four goals, one habit: a fixed amount moves to each goal every payday. Add money to any goal and its progress, and its finish date, move at once.')}
  <section class="cards">
    ${statCard('Saved across all goals', money(totalSaved), 'of ' + money0(totalTarget) + ' total target · ' + pct(totalSaved, totalTarget) + '%')}
    ${statCard('Saved every month', money(totalMonthly), 'Moved out on payday, before spending starts')}
    ${statCard('Emergency fund', money(gs[0].saved), money(emLeft) + ' to go · ' + (emLeft === 0 ? 'goal reached' : emMonths + ' months at ' + money(gs[0].monthly) + '/mo'))}
  </section>
  <section class="goals-grid">${cards}</section>`;
}

// ---- Reports ----------------------------------------------------------------

function monthTotals() {
  const rows = HISTORY.map((h) => ({ label: h.label, income: h.income, spent: h.spent }));
  for (const m of MONTHS.slice().reverse()) {
    rows.push({ label: monthLabel(m.key).slice(0, 3), income: monthIncome(m.key), spent: monthSpent(m.key) });
  }
  return rows;
}

// This month against the others: how November's kept money ranks.
function rankWord(rank, total) {
  if (rank === 1) return 'the most money kept';
  if (rank === total) return 'the least money kept';
  return 'the ' + rank + 'th most money kept';
}

// Each category now against its own three-month average, biggest change first.
function categoryComparison(month) {
  return CATEGORIES.map((c) => {
    const now = categorySpent(month, c.id);
    const avg = MONTHS.reduce((s, m) => s + categorySpent(m.key, c.id), 0) / MONTHS.length;
    return { c, now, avg, diff: now - avg };
  }).sort((a, b) => b.diff - a.diff);
}

export function viewReports() {
  const month = HOUSEHOLD.month;
  const rows = monthTotals();
  const spent = monthSpent(month);
  const avgSpent = rows.reduce((s, r) => s + r.spent, 0) / rows.length;
  const biggest = allTransactions()
    .filter((t) => t.month === month && t.type === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const byCat = categoryComparison(month);
  const up = byCat[0];
  const down = byCat[byCat.length - 1];
  const best = rows.slice().sort((a, b) => (a.income - a.spent) - (b.income - b.spent))[rows.length - 1];
  const kept = rows.map((r) => ({ ...r, kept: r.income - r.spent }));
  const novKept = kept[kept.length - 1].kept;
  const rank = kept.filter((r) => r.kept > novKept).length + 1;
  const incomeBars = rows.map((r) => ({ label: r.label, value: r.income, color: '#5b7fa6' }));
  const spentBars = rows.map((r) => ({ label: r.label, value: r.spent, color: '#2e6b4f' }));
  const avgNote = spent <= avgSpent
    ? money(avgSpent - spent) + ' under'
    : money(spent - avgSpent) + ' over';

  return `
  ${pageHead('Reports', 'Six months of household money', 'Income against spending, month by month, and where November sits against the household\'s own average. Nothing here is a guess — it is the ledger, added up.')}
  <section class="grid2">
    <article class="panel">
      <h2>Income vs spending</h2>
      <p class="muted small">Blue: income · Green: spending</p>
      ${bars(incomeBars)}
      ${bars(spentBars)}
      <p class="muted small">November: ${money(monthIncome(month))} in, ${money(spent)} out — ${money(novKept)} kept, ${rankWord(rank, kept.length)} of the six months.</p>
    </article>
    <article class="panel">
      <h2>What November says</h2>
      <ul class="insights">
        <li><b>${esc(up.c.name)} is ${money(Math.abs(up.diff))} ${up.diff >= 0 ? 'above' : 'below'}</b> its three-month average of ${money(up.avg)} — ${up.diff >= 0 ? 'the category to watch next month.' : 'a quiet month for this category.'}</li>
        <li><b>${esc(down.c.name)} is ${money(Math.abs(down.diff))} below</b> its three-month average of ${money(down.avg)} — the household's best saving this month.</li>
        <li><b>Average monthly spending is ${money(avgSpent)}</b> over the last six months. November spent ${money(spent)}, ${avgNote} that average.</li>
        <li><b>${esc(best.label)} kept the most money</b> — ${money(best.income - best.spent)} of ${money(best.income)} income stayed in the household.</li>
      </ul>
      <h2 class="sub">Biggest single expenses in November</h2>
      <table class="tx"><tbody>${biggest.map(txRow).join('')}</tbody></table>
    </article>
  </section>
  <section class="panel">
    <h2>Category vs its three-month average</h2>
    <table class="budget">
      <thead><tr><th>Category</th><th>November</th><th>3-month average</th><th>Difference</th></tr></thead>
      <tbody>${byCat.map((x) => `<tr>
        <td><span class="dot" style="background:${x.c.color}"></span> ${esc(x.c.name)}</td>
        <td>${money(x.now)}</td><td>${money(x.avg)}</td>
        <td class="${x.diff > 0 ? 'neg' : ''}">${x.diff > 0 ? '+' : '−'}${money(Math.abs(x.diff))}</td>
      </tr>`).join('')}</tbody>
    </table>
  </section>`;
}

// ---- Calculator ---------------------------------------------------------------

export function viewCalculator() {
  return `
  ${pageHead('Tools', 'Budget calculator', 'Two tools the household actually uses: the 50/30/20 split for any monthly income, and a date for any savings goal. Everything updates as you type.')}
  <section class="grid2">
    <article class="panel">
      <h2>The 50/30/20 split</h2>
      <p class="muted">Needs 50% · wants 30% · savings 20% — the classic split for a household budget. Move the sliders to fit your household.</p>
      <form id="split-form">
        <label>Monthly take-home pay ($) <input type="number" id="split-income" min="0" step="1" value="5850"></label>
        <label>Needs — rent, food, bills, transport <span class="slider-val" id="needs-val">50%</span>
          <input type="range" id="split-needs" min="30" max="70" value="50"></label>
        <label>Wants — eating out, fun, treats <span class="slider-val" id="wants-val">30%</span>
          <input type="range" id="split-wants" min="10" max="50" value="30"></label>
        <label>Savings — goals and emergencies <span class="slider-val" id="savings-val">20%</span>
          <input type="range" id="split-savings" min="5" max="50" value="20"></label>
      </form>
      <div id="split-out" class="split-out" aria-live="polite"></div>
      <p class="muted small" id="split-note"></p>
    </article>
    <article class="panel">
      <h2>When will I reach my goal?</h2>
      <p class="muted">Pick a target and a monthly amount — the tool works out the date.</p>
      <form id="goal-date-form">
        <label>Goal amount ($) <input type="number" id="gd-target" min="1" step="1" value="2400"></label>
        <label>Already saved ($) <input type="number" id="gd-saved" min="0" step="1" value="1450"></label>
        <label>Monthly saving ($) <input type="number" id="gd-monthly" min="1" step="1" value="200"></label>
      </form>
      <div id="gd-out" class="split-out" aria-live="polite"></div>
      <p class="muted small">Example filled in: the family vacation — $2,400 target, $1,450 saved, $200 a month.</p>
      <h2 class="sub">The rule behind it</h2>
      <p>Pay the future first: move savings out on payday, live on what is left. A
      household that saves $1,100 a month — like this one — puts away $13,200 in a year
      without ever feeling a pinch, because the money was never in the spending account.</p>
    </article>
  </section>`;
}
