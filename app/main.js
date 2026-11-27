// HomeLedger router: hash routes, one page per section, every link in the
// nav and in the pages leads somewhere real. After each render the page's
// controls are wired here, in one place.

import { HOUSEHOLD } from './data.js';
import {
  addBill, addToGoal, addTransaction, deleteTransaction, goals, money, money0,
  resetAll, setBillPaid, setPlanned,
} from './store.js';
import {
  viewBills, viewBudget, viewCalculator, viewDashboard, viewGoals,
  viewReports, viewTransactions,
} from './views.js';

const app = document.getElementById('app');

// Transaction list filter, kept in memory while the page is open.
const txState = { cat: '', q: '' };

function renderTxList() {
  const parts = parseHash();
  const month = parts[1] || HOUSEHOLD.month;
  const html = viewTransactions(month, txState.cat, txState.q);
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const panel = tmp.querySelectorAll('.panel')[1];
  const current = document.querySelectorAll('.panel')[1];
  if (panel && current) current.replaceWith(panel);
  const input = document.getElementById('tx-q');
  if (input) {
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
}

function parseHash() {
  const raw = (location.hash || '#/').replace(/^#/, '');
  const parts = raw.split('/').filter(Boolean);
  return parts;
}

function routeKey(parts) {
  const first = parts[0] || '';
  if (first === 'budget') return 'budget';
  if (first === 'transactions') return 'tx';
  if (first === 'bills') return 'bills';
  if (first === 'goals') return 'goals';
  if (first === 'reports') return 'reports';
  if (first === 'calculator') return 'calc';
  return 'dash';
}

function render() {
  const parts = parseHash();
  const key = routeKey(parts);
  let html = '';
  if (key === 'budget') html = viewBudget(parts[1]);
  else if (key === 'tx') html = viewTransactions(parts[1], txState.cat, txState.q);
  else if (key === 'bills') html = viewBills();
  else if (key === 'goals') html = viewGoals();
  else if (key === 'reports') html = viewReports();
  else if (key === 'calc') html = viewCalculator();
  else html = viewDashboard();
  app.innerHTML = html;
  document.querySelectorAll('.site-nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === key);
  });
  if (key === 'calc') wireCalculator();
  window.scrollTo(0, 0);
}

function rerenderKeepScroll() {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

// ---- calculator wiring ------------------------------------------------------

// The 50/30/20 split sliders. The slider the user just moved keeps its
// value; the other two share what is left, in proportion to where they were.
// (Before, every move re-scaled wants and savings around needs, so dragging
// the wants or savings slider pulled it straight back.)
const SPLIT_KEYS = ['needs', 'wants', 'savings'];
const SPLIT_RANGES = {
  needs: { min: 30, max: 70 },
  wants: { min: 10, max: 50 },
  savings: { min: 5, max: 50 },
};

function clampSplit(key, value) {
  const r = SPLIT_RANGES[key];
  return Math.min(Math.max(value, r.min), r.max);
}

function splitCalc(movedId) {
  const incomeEl = document.getElementById('split-income');
  const els = {
    needs: document.getElementById('split-needs'),
    wants: document.getElementById('split-wants'),
    savings: document.getElementById('split-savings'),
  };
  if (!incomeEl || !els.needs) return;
  const income = Number(incomeEl.value) || 0;
  const vals = {
    needs: Number(els.needs.value),
    wants: Number(els.wants.value),
    savings: Number(els.savings.value),
  };
  const moved = movedId ? movedId.replace('split-', '') : 'needs';
  if (SPLIT_KEYS.includes(moved)) {
    // The slider just moved keeps its value; the other two share what is
    // left, in proportion to where they were. Moving the income slider
    // leaves the split alone — only the amounts change.
    vals[moved] = clampSplit(moved, vals[moved]);
    const others = SPLIT_KEYS.filter((k) => k !== moved);
    const rest = 100 - vals[moved];
    const sum = vals[others[0]] + vals[others[1]];
    let first = sum > 0 ? Math.round((vals[others[0]] / sum) * rest) : Math.round(rest / 2);
    first = clampSplit(others[0], first);
    let second = rest - first;
    second = clampSplit(others[1], second);
    first = clampSplit(others[0], rest - second);
    second = rest - first;
    vals[others[0]] = first;
    vals[others[1]] = second;
  }
  const needs = vals.needs;
  const wants = vals.wants;
  const savings = vals.savings;
  els.needs.value = String(needs);
  els.wants.value = String(wants);
  els.savings.value = String(savings);
  document.getElementById('needs-val').textContent = needs + '%';
  document.getElementById('wants-val').textContent = wants + '%';
  document.getElementById('savings-val').textContent = savings + '%';
  const nAmt = (income * needs) / 100;
  const wAmt = (income * wants) / 100;
  const sAmt = (income * savings) / 100;
  document.getElementById('split-out').innerHTML =
    `<p><b>Needs:</b> ${money(nAmt)} a month</p>` +
    `<p><b>Wants:</b> ${money(wAmt)} a month</p>` +
    `<p><b>Savings:</b> ${money(sAmt)} a month — ${money(sAmt * 12)} in a year</p>`;
  const note = document.getElementById('split-note');
  if (savings < 20) {
    note.textContent = 'Savings under 20% still helps — but see if a want can wait, so the future gets a bigger share.';
  } else if (sAmt <= 0) {
    note.textContent = 'That savings rate builds a real cushion — enter a take-home pay above to see how fast.';
  } else {
    // How fast the emergency fund actually fills at this savings amount.
    const em = goals()[0];
    const emLeft = Math.max(0, em.target - em.saved);
    if (emLeft === 0) {
      note.textContent = 'The emergency fund is already full — that savings rate is building the next goal instead.';
    } else {
      const months = Math.ceil(emLeft / sAmt);
      note.textContent = `That savings rate builds a real cushion: at ${money(sAmt)} a month, the emergency fund's missing ${money(emLeft)} fills in about ${months} month${months === 1 ? '' : 's'}.`;
    }
  }
}

function goalDateCalc() {
  const target = Number(document.getElementById('gd-target').value) || 0;
  const saved = Number(document.getElementById('gd-saved').value) || 0;
  const monthly = Number(document.getElementById('gd-monthly').value) || 0;
  const out = document.getElementById('gd-out');
  if (!out) return;
  const left = target - saved;
  if (left <= 0) {
    out.innerHTML = '<p><b>Goal already reached.</b> The target is covered — time to set a bigger one.</p>';
    return;
  }
  if (monthly <= 0) {
    out.innerHTML = '<p>Enter a monthly amount to see the date.</p>';
    return;
  }
  const months = Math.ceil(left / monthly);
  // "Today" is the date the household's ledger has reached (30 November
  // 2026), so the finish date counts forward from there.
  const [ty, tm, td] = HOUSEHOLD.today.split('-').map(Number);
  const date = new Date(ty, tm - 1, td);
  date.setMonth(date.getMonth() + months);
  const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const years = (months / 12).toFixed(1);
  out.innerHTML = `<p><b>${money(left)} to go</b> — at ${money(monthly)} a month, about <b>${months} month${months === 1 ? '' : 's'}</b> (${years} years).</p>` +
    `<p>Reached around <b>${label}</b>.</p>`;
}

function wireCalculator() {
  splitCalc();
  goalDateCalc();
  ['split-income', 'split-needs', 'split-wants', 'split-savings'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => splitCalc(id));
  });
  ['gd-target', 'gd-saved', 'gd-monthly'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', goalDateCalc);
  });
}

// ---- delegated actions ------------------------------------------------------

document.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'delete-tx') {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(btn.dataset.id);
      rerenderKeepScroll();
    }
  } else if (action === 'toggle-bill') {
    const paid = btn.textContent.trim().startsWith('Mark paid');
    setBillPaid(btn.dataset.id, paid);
    rerenderKeepScroll();
  } else if (action === 'reset-all') {
    if (window.confirm('Reset all changes back to the sample household data?')) {
      resetAll();
      render();
    }
  }
});

document.addEventListener('submit', (ev) => {
  const form = ev.target;
  if (form.id === 'add-tx') {
    ev.preventDefault();
    const fd = new FormData(form);
    const amount = Number(fd.get('amount'));
    const date = String(fd.get('date') || '2026-11-30');
    addTransaction({
      month: date.slice(0, 7),
      date,
      desc: String(fd.get('desc') || '').trim(),
      cat: String(fd.get('cat')),
      amount,
      type: String(fd.get('type')),
    });
    document.getElementById('add-tx-msg').textContent = 'Added — the ledger, budget and dashboard all include it now.';
    render();
  } else if (form.id === 'add-bill') {
    ev.preventDefault();
    const fd = new FormData(form);
    addBill({
      name: String(fd.get('name') || '').trim(),
      cat: String(fd.get('cat')),
      amount: Number(fd.get('amount')),
      dueDay: Number(fd.get('dueDay')),
    });
    document.getElementById('add-bill-msg').textContent = 'Bill added — it shows in the list above.';
    render();
  } else if (form.classList.contains('goal-form')) {
    ev.preventDefault();
    const fd = new FormData(form);
    addToGoal(form.dataset.goal, Number(fd.get('amount')));
    render();
  }
});

document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.matches('[data-action="plan"]')) {
    const amount = Math.max(0, Number(el.value) || 0);
    setPlanned(el.dataset.month, el.dataset.cat, amount);
    rerenderKeepScroll();
  } else if (el.id === 'tx-cat') {
    txState.cat = el.value;
    renderTxList();
  }
});

document.addEventListener('input', (ev) => {
  const el = ev.target;
  if (el.id === 'tx-q') {
    txState.q = el.value.trim();
    clearTimeout(window.__txSearchTimer);
    window.__txSearchTimer = setTimeout(renderTxList, 250);
  }
});

window.addEventListener('hashchange', render);
render();
