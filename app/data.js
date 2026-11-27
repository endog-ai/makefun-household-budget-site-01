// HomeLedger seed data: the Alvarez household, November 2026.
// Every figure on every page is computed from these same lists, so the
// dashboard, budget bars, ledger, bills and reports always agree.
// Amounts are US dollars. Months are YYYY-MM keys, newest first.
//
// The lists below are written as compact rows and expanded by the builders
// at the bottom of the file: a transaction is [date, description, category,
// amount, type, billId?], a category [id, name, color, icon], a bill
// [id, name, category, amount, dueDay, autopay, paid], a goal
// [id, name, note, target, saved, monthly, color]. One row per fact keeps
// the ledger readable and stops the same keys being repeated ninety-six
// times over.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  month: '2026-11',
  monthLabel: 'November 2026',
  members: 4,
  // The ledger runs through 30 November 2026, so that is the household's
  // "today": bills still unpaid on that date are overdue, not "due soon".
  today: '2026-11-30',
};

const CATEGORY_ROWS = [
  ['housing', 'Housing', '#2e6b4f', '⌂'],
  ['groceries', 'Groceries', '#4d8a5f', '◉'],
  ['dining', 'Dining out', '#d98e32', '✦'],
  ['utilities', 'Utilities', '#5b7fa6', '↯'],
  ['transport', 'Transport', '#7a6aa8', '➤'],
  ['health', 'Health', '#c05b6e', '+'],
  ['entertainment', 'Entertainment', '#b4763b', '♪'],
  ['kids', 'Kids & school', '#3f8f8a', '✎'],
  ['personal', 'Personal', '#8a7a5b', '✿'],
];

export const CATEGORIES = CATEGORY_ROWS.map(([id, name, color, icon]) => ({ id, name, color, icon }));

// Planned spend per category, per month, in CATEGORIES order. November is
// the current month.
const PLANNED_ROWS = {
  '2026-11': [1700, 720, 320, 350, 480, 180, 150, 240, 170],
  '2026-10': [1700, 700, 300, 340, 480, 160, 150, 260, 150],
  '2026-09': [1700, 680, 280, 330, 470, 150, 140, 300, 150],
};

export const PLANNED = {};
for (const [month, amounts] of Object.entries(PLANNED_ROWS)) {
  PLANNED[month] = {};
  CATEGORIES.forEach((c, i) => { PLANNED[month][c.id] = amounts[i]; });
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function monthLabelFor(key) {
  const [year, m] = key.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + year;
}

export const MONTHS = Object.keys(PLANNED_ROWS).map((key) => ({ key, label: monthLabelFor(key) }));

// Monthly totals for the months before the detailed ledger starts.
const HISTORY_ROWS = [
  ['2026-06', 'Jun', 5620, 3710],
  ['2026-07', 'Jul', 5850, 4020],
  ['2026-08', 'Aug', 5710, 3890],
];

export const HISTORY = HISTORY_ROWS.map(([month, label, income, spent]) => ({ month, label, income, spent }));

// type: 'income' | 'expense'. billId links a transaction to a recurring bill.
// The id is derived from the date ('t' + YYYYMMDD, with a letter when one
// day holds more than one transaction); the month comes from the date too,
// so neither has to be repeated on every row.
const seenOnDay = {};
function txRow([date, desc, cat, amount, type, billId]) {
  const day = date.replaceAll('-', '');
  const n = (seenOnDay[day] = (seenOnDay[day] || 0) + 1);
  const suffix = n === 1 ? '' : String.fromCharCode(96 + n);
  const row = { id: 't' + day + suffix, month: date.slice(0, 7), date, desc, cat, amount, type };
  if (billId) row.billId = billId;
  return row;
}

const TRANSACTION_ROWS = [
  // ---- November 2026 ----
  ['2026-11-01', 'Salary — Mara Alvarez', null, 2600, 'income'],
  ['2026-11-01', 'Rent — Maple Street apartment', 'housing', 1450, 'expense', 'rent'],
  ['2026-11-02', 'GreenMart weekly shop', 'groceries', 86.4, 'expense'],
  ['2026-11-03', 'City gym membership', 'health', 39, 'expense', 'gym'],
  ['2026-11-04', 'Corner bakery lunch', 'dining', 42.5, 'expense'],
  ['2026-11-05', 'Home insurance premium', 'housing', 210, 'expense', 'insurance'],
  ['2026-11-06', 'GreenMart weekly shop', 'groceries', 64.2, 'expense'],
  ['2026-11-07', 'Pizza night with the kids', 'dining', 28.75, 'expense'],
  ['2026-11-08', 'Internet — Fiber 200', 'utilities', 79, 'expense', 'internet'],
  ['2026-11-09', 'School lunch money — Sofia', 'kids', 45, 'expense'],
  ['2026-11-10', 'StreamBox subscription', 'entertainment', 16, 'expense', 'streaming'],
  ['2026-11-11', 'Farmers market vegetables', 'groceries', 92.75, 'expense'],
  ['2026-11-12', 'Electricity bill', 'utilities', 132.4, 'expense', 'electric'],
  ['2026-11-13', 'Fuel — Shell station', 'transport', 45.2, 'expense'],
  ['2026-11-14', 'Cinema — family movie', 'entertainment', 32, 'expense'],
  ['2026-11-15', 'Salary — Mara Alvarez', null, 2600, 'income'],
  ['2026-11-15', 'Car loan payment', 'transport', 320, 'expense', 'carloan'],
  ['2026-11-16', 'GreenMart weekly shop', 'groceries', 58.3, 'expense'],
  ['2026-11-17', 'Dentist check-up — Leo', 'health', 120, 'expense'],
  ['2026-11-18', 'Sushi dinner — date night', 'dining', 56.2, 'expense'],
  ['2026-11-19', 'School supplies — notebooks', 'kids', 62.4, 'expense'],
  ['2026-11-20', 'Freelance design — invoice 114', null, 650, 'income'],
  ['2026-11-20', 'GreenMart weekly shop', 'groceries', 74.1, 'expense'],
  ['2026-11-21', 'Pharmacy — vitamins', 'health', 24.9, 'expense'],
  ['2026-11-22', 'Bus passes — two kids', 'transport', 68, 'expense'],
  ['2026-11-22', 'Sunday roast ingredients', 'groceries', 49.85, 'expense'],
  ['2026-11-23', 'Haircut — Mara', 'personal', 35, 'expense'],
  ['2026-11-24', 'GreenMart weekly shop', 'groceries', 81.6, 'expense'],
  ['2026-11-24', 'Takeaway Thai', 'dining', 34.8, 'expense'],
  ['2026-11-25', 'Kids shoes — Leo', 'kids', 58, 'expense'],
  ['2026-11-25', 'Fuel — Shell station', 'transport', 38.6, 'expense'],
  ['2026-11-25', 'Concert tickets — local band', 'entertainment', 68, 'expense'],
  ['2026-11-26', 'GreenMart weekly shop', 'groceries', 66.45, 'expense'],
  ['2026-11-26', 'Birthday gift — grandma', 'personal', 42, 'expense'],
  ['2026-11-26', 'After-school activity fee', 'kids', 75, 'expense'],
  ['2026-11-27', 'Pharmacy — cold medicine', 'health', 18.5, 'expense'],
  ['2026-11-27', 'Fuel — Shell station', 'transport', 52.1, 'expense'],
  ['2026-11-28', 'GreenMart weekly shop', 'groceries', 54.9, 'expense'],
  ['2026-11-28', 'Burger joint — Friday treat', 'dining', 48.6, 'expense'],
  ['2026-11-29', 'Bookshop — two novels', 'entertainment', 24.5, 'expense'],
  ['2026-11-29', 'Clothes — winter jacket', 'personal', 68.9, 'expense'],
  ['2026-11-30', 'GreenMart weekly shop', 'groceries', 71.25, 'expense'],
  ['2026-11-30', 'Café brunch — Sunday', 'dining', 22.4, 'expense'],
  ['2026-11-30', 'Parking — city centre', 'transport', 18, 'expense'],
  ['2026-11-30', 'Neighbourhood bistro dinner', 'dining', 63.15, 'expense'],
  // ---- October 2026 ----
  ['2026-10-01', 'Salary — Mara Alvarez', null, 2600, 'income'],
  ['2026-10-01', 'Rent — Maple Street apartment', 'housing', 1450, 'expense', 'rent'],
  ['2026-10-03', 'GreenMart weekly shop', 'groceries', 88.1, 'expense'],
  ['2026-10-05', 'Home insurance premium', 'housing', 210, 'expense', 'insurance'],
  ['2026-10-07', 'Electricity bill', 'utilities', 128.6, 'expense', 'electric'],
  ['2026-10-08', 'Internet — Fiber 200', 'utilities', 79, 'expense', 'internet'],
  ['2026-10-10', 'GreenMart weekly shop', 'groceries', 72.45, 'expense'],
  ['2026-10-12', 'School trip — museum', 'kids', 95, 'expense'],
  ['2026-10-14', 'Fuel — Shell station', 'transport', 51.3, 'expense'],
  ['2026-10-15', 'Salary — Mara Alvarez', null, 2600, 'income'],
  ['2026-10-15', 'Car loan payment', 'transport', 320, 'expense', 'carloan'],
  ['2026-10-16', 'GreenMart weekly shop', 'groceries', 69.8, 'expense'],
  ['2026-10-17', 'Restaurant — anniversary', 'dining', 86.4, 'expense'],
  ['2026-10-18', 'Water bill', 'utilities', 44.1, 'expense', 'water'],
  ['2026-10-19', 'Pharmacy — prescription', 'health', 31.2, 'expense'],
  ['2026-10-20', 'Freelance design — invoice 109', null, 480, 'income'],
  ['2026-10-21', 'GreenMart weekly shop', 'groceries', 81.25, 'expense'],
  ['2026-10-22', 'Cinema — family movie', 'entertainment', 30, 'expense'],
  ['2026-10-23', 'School uniforms — two sets', 'kids', 124, 'expense'],
  ['2026-10-24', 'Takeaway pizza', 'dining', 26.9, 'expense'],
  ['2026-10-25', 'GreenMart weekly shop', 'groceries', 66.7, 'expense'],
  ['2026-10-26', 'Fuel — Shell station', 'transport', 44.8, 'expense'],
  ['2026-10-27', 'Haircut — Daniel', 'personal', 28, 'expense'],
  ['2026-10-28', 'Phone bill', 'utilities', 85, 'expense', 'phone'],
  ['2026-10-29', 'Bookshop — kids books', 'entertainment', 19.9, 'expense'],
  ['2026-10-30', 'GreenMart weekly shop', 'groceries', 59.3, 'expense'],
  ['2026-10-31', 'Halloween treats', 'dining', 41.2, 'expense'],
  // ---- September 2026 ----
  ['2026-09-01', 'Salary — Mara Alvarez', null, 2600, 'income'],
  ['2026-09-01', 'Rent — Maple Street apartment', 'housing', 1450, 'expense', 'rent'],
  ['2026-09-04', 'GreenMart weekly shop', 'groceries', 79.6, 'expense'],
  ['2026-09-05', 'Home insurance premium', 'housing', 210, 'expense', 'insurance'],
  ['2026-09-08', 'Internet — Fiber 200', 'utilities', 79, 'expense', 'internet'],
  ['2026-09-10', 'School term fees', 'kids', 180, 'expense'],
  ['2026-09-11', 'GreenMart weekly shop', 'groceries', 68.25, 'expense'],
  ['2026-09-12', 'Electricity bill', 'utilities', 121.8, 'expense', 'electric'],
  ['2026-09-15', 'Salary — Mara Alvarez', null, 2600, 'income'],
  ['2026-09-15', 'Car loan payment', 'transport', 320, 'expense', 'carloan'],
  ['2026-09-16', 'Fuel — Shell station', 'transport', 47.5, 'expense'],
  ['2026-09-17', 'Dentist check-up — Mara', 'health', 95, 'expense'],
  ['2026-09-18', 'GreenMart weekly shop', 'groceries', 74.9, 'expense'],
  ['2026-09-19', 'Restaurant — family dinner', 'dining', 64.3, 'expense'],
  ['2026-09-20', 'Freelance design — invoice 104', null, 390, 'income'],
  ['2026-09-22', 'GreenMart weekly shop', 'groceries', 71.4, 'expense'],
  ['2026-09-23', 'Takeaway Thai', 'dining', 31.5, 'expense'],
  ['2026-09-12', 'Haircut — Daniel', 'personal', 32, 'expense'],
  ['2026-09-25', 'Clothes — school shoes', 'personal', 54.9, 'expense'],
  ['2026-09-27', 'GreenMart weekly shop', 'groceries', 67.3, 'expense'],
  ['2026-09-24', 'Cinema — family movie', 'entertainment', 28, 'expense'],
  ['2026-09-26', 'Water bill', 'utilities', 42.6, 'expense', 'water'],
  ['2026-09-28', 'Phone bill', 'utilities', 85, 'expense', 'phone'],
  ['2026-09-30', 'GreenMart weekly shop', 'groceries', 63.85, 'expense'],
];

export const TRANSACTIONS = TRANSACTION_ROWS.map(txRow);

// Recurring bills. paid mirrors the seed transactions above: a paid bill
// already has its transaction in TRANSACTIONS.
const BILL_ROWS = [
  ['rent', 'Rent — Maple Street', 'housing', 1450, 1, true, true],
  ['insurance', 'Home insurance', 'housing', 210, 5, true, true],
  ['internet', 'Internet — Fiber 200', 'utilities', 79, 8, true, true],
  ['streaming', 'StreamBox subscription', 'entertainment', 16, 10, true, true],
  ['electric', 'Electricity', 'utilities', 132.4, 12, false, true],
  ['carloan', 'Car loan payment', 'transport', 320, 15, true, true],
  ['water', 'Water bill', 'utilities', 46.3, 18, false, false],
  ['phone', 'Mobile phones — 2 lines', 'utilities', 85, 20, false, false],
  ['gym', 'City gym membership', 'health', 39, 3, true, true],
];

export const BILLS = BILL_ROWS.map(([id, name, cat, amount, dueDay, autopay, paid]) => ({ id, name, cat, amount, dueDay, autopay, paid }));

// Savings goals. monthly is the planned contribution each month.
const GOAL_ROWS = [
  ['emergency', 'Emergency fund', 'Six months of essentials, for peace of mind', 10000, 8200, 400, '#2e6b4f'],
  ['vacation', 'Family vacation — the coast', 'A week by the sea next summer', 2400, 1450, 200, '#5b7fa6'],
  ['car', 'Next family car', 'Replace the old hatchback in 2027', 6000, 3200, 350, '#7a6aa8'],
  ['repairs', 'Home repairs', 'Roof fix and a new water heater', 3000, 900, 150, '#d98e32'],
];

export const GOALS = GOAL_ROWS.map(([id, name, note, target, saved, monthly, color]) => ({ id, name, note, target, saved, monthly, color }));

// Practical money tips shown on the dashboard, written for a household.
export const TIPS = [
  { title: 'Shop with a list, once a week', body: 'The Alvarez family spends $699.80 on groceries this month across ten shops. One planned weekly shop, with a list, keeps impulse buys — and the total — down.' },
  { title: 'Pay yourself first', body: 'Move the savings amount out on payday, before spending starts. This household saves $1,100 a month across four goals and never misses it.' },
  { title: 'One streaming service at a time', body: 'Rotate subscriptions month by month instead of paying for all of them at once. StreamBox costs $16 a month — $192 a year for one service.' },
];
