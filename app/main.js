// HomeLedger router: hash routes, one page per section, every link in the
// nav and in the pages leads somewhere real. After each render the page's
// controls are wired here, in one place.
//
// Rendering, actions and forms are kept apart: ROUTES maps a hash to its
// view, ACTIONS maps a data-action button to its handler, FORMS maps a
// form to its submit handler. Adding a page, a button or a form means
// adding one entry, not another branch in a long if/else chain.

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

// ---- routing ----------------------------------------------------------------

const ROUTES = {
  budget: (parts) => viewBudget(parts[1]),
  tx: (parts) => viewTransactions(parts[1], txState.cat, txState.q),
  bills: () => viewBills(),
  goals: () => viewGoals(),
  reports: () => viewReports(),
  calc: () => viewCalculator(),
  dash: () => viewDashboard(),
};

function parseHash() {
  const raw = (location.hash || '#/').replace(/^#/, '');
  return raw.split('/').filter(Boolean);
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
  app.innerHTML = ROUTES[key](parts);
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

// Re-render only the transactions table (keeps the search box focused).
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

// ---- calculator ---------------------------------------------------------------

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

function readSplitEls() {
  return {
    income: document.getElementById('split-income'),
    needs: document.getElementById('split-needs'),
    wants: document.getElementById('split-wants'),
    savings: document.getElementById('split-savings'),
  };
}

function readSplitValues(els) {
  return {
    needs: Number(els.needs.value),
    wants: Number(els.wants.value),
    savings: Number(els.savings.value),
  };
}

// Share `rest` between the two sliders the user did not move, in proportion
// to where they were, keeping each inside its own range.
function shareRest(vals, moved, rest) {
  const others = SPLIT_KEYS.filter((k) => k !== moved);
  const sum = vals[others[0]] + vals[others[1]];
  let first = sum > 0 ? Math.round((vals[others[0]] / sum) * rest) : Math.round(rest / 2);
  first = clampSplit(others[0], first);
  let second = clampSplit(others[1], rest - first);
  first = clampSplit(others[0], rest - second);
  return { [others[0]]: first, [others[1]]: rest - first };
}

function rebalanceSplit(vals, movedId) {
  const moved = movedId ? movedId.replace('split-', '') : 'needs';
  if (!SPLIT_KEYS.includes(moved)) return vals;
  // The slider just moved keeps its value; moving the income slider leaves
  // the split alone — only the amounts change.
  const out = { ...vals, [moved]: clampSplit(moved, vals[moved]) };
  return { ...out, ...shareRest(out, moved, 100 - out[moved]) };
}

function renderSplit(income, vals) {
  const els = readSplitEls();
  els.needs.value = String(vals.needs);
  els.wants.value = String(vals.wants);
  els.savings.value = String(vals.savings);
  document.getElementById('needs-val').textContent = vals.needs + '%';
  document.getElementById('wants-val').textContent = vals.wants + '%';
  document.getElementById('savings-val').textContent = vals.savings + '%';
  const nAmt = (income * vals.needs) / 100;
  const wAmt = (income * vals.wants) / 100;
  const sAmt = (income * vals.savings) / 100;
  document.getElementById('split-out').innerHTML =
    `<p><b>Needs:</b> ${money(nAmt)} a month</p>` +
    `<p><b>Wants:</b> ${money(wAmt)} a month</p>` +
    `<p><b>Savings:</b> ${money(sAmt)} a month — ${money(sAmt * 12)} in a year</p>`;
  renderSplitNote(vals.savings, sAmt);
}

function renderSplitNote(savings, sAmt) {
  const note = document.getElementById('split-note');
  if (savings < 20) {
    note.textContent = 'Savings under 20% still helps — but see if a want can wait, so the future gets a bigger share.';
    return;
  }
  if (sAmt <= 0) {
    note.textContent = 'That savings rate builds a real cushion — enter a take-home pay above to see how fast.';
    return;
  }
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

function splitCalc(movedId) {
  const els = readSplitEls();
  if (!els.income || !els.needs) return;
  const income = Number(els.income.value) || 0;
  renderSplit(income, rebalanceSplit(readSplitValues(els), movedId));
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

// ---- delegated actions --------------------------------------------------------

// One handler per button kind; the click listener only dispatches.
const ACTIONS = {
  'delete-tx': (btn) => {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(btn.dataset.id);
      rerenderKeepScroll();
    }
  },
  'toggle-bill': (btn) => {
    const paid = btn.textContent.trim().startsWith('Mark paid');
    setBillPaid(btn.dataset.id, paid);
    rerenderKeepScroll();
  },
  'reset-all': () => {
    if (window.confirm('Reset all changes back to the sample household data?')) {
      resetAll();
      render();
    }
  },
};

document.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const handler = ACTIONS[btn.dataset.action];
  if (handler) handler(btn);
});

// ---- forms --------------------------------------------------------------------

function formValues(form) {
  const fd = new FormData(form);
  const out = {};
  for (const [k, v] of fd.entries()) out[k] = typeof v === 'string' ? v : String(v);
  return out;
}

const FORMS = {
  'add-tx': (form) => {
    const v = formValues(form);
    addTransaction({
      month: String(v.date || '2026-11-30').slice(0, 7),
      date: String(v.date || '2026-11-30'),
      desc: String(v.desc || '').trim(),
      cat: String(v.cat),
      amount: Number(v.amount),
      type: String(v.type),
    });
    document.getElementById('add-tx-msg').textContent = 'Added — the ledger, budget and dashboard all include it now.';
    render();
  },
  'add-bill': (form) => {
    const v = formValues(form);
    addBill({
      name: String(v.name || '').trim(),
      cat: String(v.cat),
      amount: Number(v.amount),
      dueDay: Number(v.dueDay),
    });
    document.getElementById('add-bill-msg').textContent = 'Bill added — it shows in the list above.';
    render();
  },
  'goal-form': (form) => {
    addToGoal(form.dataset.goal, Number(formValues(form).amount));
    render();
  },
};

document.addEventListener('submit', (ev) => {
  const form = ev.target;
  const handler = FORMS[form.id] || (form.classList.contains('goal-form') ? FORMS['goal-form'] : null);
  if (!handler) return;
  ev.preventDefault();
  handler(form);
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
