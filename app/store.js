// HomeLedger store: one source of truth for the household's money.
// Seed data comes from data.js; anything the household changes (a new
// transaction, a bill marked paid, a goal contribution, an edited budget)
// is kept in localStorage under one key and merged on top of the seed.
// Every figure the site shows is computed here, so pages cannot disagree.

import { BILLS, CATEGORIES, GOALS, HOUSEHOLD, MONTHS, PLANNED, TRANSACTIONS } from './data.js';

const KEY = 'homeledger-v1';

// ---- saved state ----------------------------------------------------------

// The saved blob is one JSON object with a fixed shape. Each field is read
// through a guard so a half-written or hand-edited blob can never crash
// the site: a wrong type falls back to the empty value for that field.
function loadSaved() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadList(saved, field) {
  return Array.isArray(saved[field]) ? saved[field] : [];
}

function loadMap(saved, field) {
  const v = saved[field];
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}

function saveAll(saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Private mode or full storage: the site still works for the session.
  }
}

const saved = loadSaved();

// Added transactions (beyond the seed) and ids of seed transactions deleted.
export const state = {
  addedTx: loadList(saved, 'addedTx'),
  deletedTxIds: loadList(saved, 'deletedTxIds'),
  billPaid: loadMap(saved, 'billPaid'),
  addedBills: loadList(saved, 'addedBills'),
  goalAdded: loadMap(saved, 'goalAdded'),
  plannedEdits: loadMap(saved, 'plannedEdits'),
};

export function persist() {
  saveAll({
    addedTx: state.addedTx,
    deletedTxIds: state.deletedTxIds,
    billPaid: state.billPaid,
    addedBills: state.addedBills,
    goalAdded: state.goalAdded,
    plannedEdits: state.plannedEdits,
  });
}

export function resetAll() {
  state.addedTx = [];
  state.deletedTxIds = [];
  state.billPaid = {};
  state.addedBills = [];
  state.goalAdded = {};
  state.plannedEdits = {};
  persist();
}

// ---- shared list math -----------------------------------------------------

function sumAmounts(list) {
  return list.reduce((sum, t) => sum + t.amount, 0);
}

function ofType(list, type) {
  return list.filter((t) => t.type === type);
}

function inMonth(list, month) {
  return list.filter((t) => t.month === month);
}

function sortNewestFirst(list) {
  return list.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// ---- derived data ---------------------------------------------------------

export function allTransactions() {
  const deleted = new Set(state.deletedTxIds);
  const list = TRANSACTIONS.filter((t) => !deleted.has(t.id)).concat(state.addedTx);
  return sortNewestFirst(list);
}

export function monthTransactions(month) {
  return inMonth(allTransactions(), month);
}

export function monthIncome(month) {
  return sumAmounts(ofType(monthTransactions(month), 'income'));
}

export function monthSpent(month) {
  return sumAmounts(ofType(monthTransactions(month), 'expense'));
}

export function categorySpent(month, catId) {
  return sumAmounts(monthTransactions(month).filter((t) => t.type === 'expense' && t.cat === catId));
}

export function plannedFor(month) {
  const base = PLANNED[month] || {};
  const edits = state.plannedEdits[month] || {};
  const out = {};
  for (const c of CATEGORIES) out[c.id] = edits[c.id] ?? base[c.id] ?? 0;
  return out;
}

export function plannedTotal(month) {
  return Object.values(plannedFor(month)).reduce((a, b) => a + b, 0);
}

export function bills() {
  return BILLS.concat(state.addedBills).map((b) => ({
    ...b,
    paid: state.billPaid[b.id] ?? b.paid,
  }));
}

export function addBill(bill) {
  const id = 'b' + Date.now().toString(36);
  state.addedBills.push({ ...bill, id, autopay: false, paid: false });
  persist();
  return id;
}

export function billById(id) {
  return bills().find((b) => b.id === id);
}

export function unpaidBillsTotal() {
  return sumAmounts(bills().filter((b) => !b.paid));
}

export function goals() {
  return GOALS.map((g) => ({
    ...g,
    saved: g.saved + (state.goalAdded[g.id] || 0),
  }));
}

export function months() {
  return MONTHS;
}

export function currentMonth() {
  return HOUSEHOLD.month;
}

// The day of the month the household's ledger has reached (30 November
// 2026): an unpaid bill due before this day is overdue.
export function todayDay() {
  return Number(HOUSEHOLD.today.slice(8, 10));
}

// ---- mutations ------------------------------------------------------------

export function addTransaction(tx) {
  const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  state.addedTx.push({ ...tx, id });
  persist();
  return id;
}

export function deleteTransaction(id) {
  const i = state.addedTx.findIndex((t) => t.id === id);
  if (i !== -1) {
    state.addedTx.splice(i, 1);
  } else if (!state.deletedTxIds.includes(id)) {
    state.deletedTxIds.push(id);
  }
  persist();
}

export function setBillPaid(billId, paid) {
  // Look in bills(), not the seed list: a bill the household added has the
  // same toggle button, and marking it paid must work the same way.
  const bill = bills().find((b) => b.id === billId);
  if (!bill) return;
  state.billPaid[billId] = paid;
  if (paid) {
    const already = allTransactions().some((t) => t.billId === billId && t.month === currentMonth());
    if (!already) {
      addTransaction({
        month: currentMonth(),
        date: currentMonth() + '-' + String(Math.min(bill.dueDay, 28)).padStart(2, '0'),
        desc: bill.name,
        cat: bill.cat,
        amount: bill.amount,
        type: 'expense',
        billId,
      });
    }
  } else {
    const linked = allTransactions().find((t) => t.billId === billId && t.month === currentMonth());
    if (linked) deleteTransaction(linked.id);
  }
  persist();
}

export function addToGoal(goalId, amount) {
  if (!amount || amount <= 0) return;
  state.goalAdded[goalId] = (state.goalAdded[goalId] || 0) + amount;
  persist();
}

export function setPlanned(month, catId, amount) {
  if (!state.plannedEdits[month]) state.plannedEdits[month] = {};
  state.plannedEdits[month][catId] = amount;
  persist();
}

// ---- formatting -----------------------------------------------------------

function withSign(n, formatted) {
  return (n < 0 ? '-' : '') + formatted;
}

function grouped(n, digits) {
  return Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function money(n) {
  return withSign(n, '$' + grouped(n, 2));
}

export function money0(n) {
  return withSign(n, '$' + Math.abs(Math.round(n)).toLocaleString('en-US'));
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function shortDate(iso) {
  const [, m, d] = iso.split('-');
  return SHORT_MONTHS[Number(m) - 1] + ' ' + Number(d);
}
