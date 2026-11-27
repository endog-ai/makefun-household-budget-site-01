// HomeLedger seed data: the Alvarez household, November 2026.
// Every figure on every page is computed from these same lists, so the
// dashboard, budget bars, ledger, bills and reports always agree.
// Amounts are US dollars. Months are YYYY-MM keys, newest first.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  month: '2026-11',
  monthLabel: 'November 2026',
  members: 4,
  // The ledger runs through 30 November 2026, so that is the household's
  // "today": bills still unpaid on that date are overdue, not "due soon".
  today: '2026-11-30',
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2e6b4f', icon: '⌂' },
  { id: 'groceries', name: 'Groceries', color: '#4d8a5f', icon: '◉' },
  { id: 'dining', name: 'Dining out', color: '#d98e32', icon: '✦' },
  { id: 'utilities', name: 'Utilities', color: '#5b7fa6', icon: '↯' },
  { id: 'transport', name: 'Transport', color: '#7a6aa8', icon: '➤' },
  { id: 'health', name: 'Health', color: '#c05b6e', icon: '+' },
  { id: 'entertainment', name: 'Entertainment', color: '#b4763b', icon: '♪' },
  { id: 'kids', name: 'Kids & school', color: '#3f8f8a', icon: '✎' },
  { id: 'personal', name: 'Personal', color: '#8a7a5b', icon: '✿' },
];

// Planned spend per category, per month. November is the current month.
export const PLANNED = {
  '2026-11': { housing: 1700, groceries: 720, dining: 320, utilities: 350, transport: 480, health: 180, entertainment: 150, kids: 240, personal: 170 },
  '2026-10': { housing: 1700, groceries: 700, dining: 300, utilities: 340, transport: 480, health: 160, entertainment: 150, kids: 260, personal: 150 },
  '2026-09': { housing: 1700, groceries: 680, dining: 280, utilities: 330, transport: 470, health: 150, entertainment: 140, kids: 300, personal: 150 },
};

export const MONTHS = [
  { key: '2026-11', label: 'November 2026' },
  { key: '2026-10', label: 'October 2026' },
  { key: '2026-09', label: 'September 2026' },
];

// Monthly totals for the months before the detailed ledger starts.
export const HISTORY = [
  { month: '2026-06', label: 'Jun', income: 5620, spent: 3710 },
  { month: '2026-07', label: 'Jul', income: 5850, spent: 4020 },
  { month: '2026-08', label: 'Aug', income: 5710, spent: 3890 },
];

// type: 'income' | 'expense'. billId links a transaction to a recurring bill.
export const TRANSACTIONS = [
  // ---- November 2026 ----
  { id: 't1101', month: '2026-11', date: '2026-11-01', desc: 'Salary — Mara Alvarez', cat: null, amount: 2600, type: 'income' },
  { id: 't1102', month: '2026-11', date: '2026-11-01', desc: 'Rent — Maple Street apartment', cat: 'housing', amount: 1450, type: 'expense', billId: 'rent' },
  { id: 't1103', month: '2026-11', date: '2026-11-02', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 86.40, type: 'expense' },
  { id: 't1104', month: '2026-11', date: '2026-11-03', desc: 'City gym membership', cat: 'health', amount: 39, type: 'expense', billId: 'gym' },
  { id: 't1105', month: '2026-11', date: '2026-11-04', desc: 'Corner bakery lunch', cat: 'dining', amount: 42.50, type: 'expense' },
  { id: 't1106', month: '2026-11', date: '2026-11-05', desc: 'Home insurance premium', cat: 'housing', amount: 210, type: 'expense', billId: 'insurance' },
  { id: 't1107', month: '2026-11', date: '2026-11-06', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 64.20, type: 'expense' },
  { id: 't1108', month: '2026-11', date: '2026-11-07', desc: 'Pizza night with the kids', cat: 'dining', amount: 28.75, type: 'expense' },
  { id: 't1109', month: '2026-11', date: '2026-11-08', desc: 'Internet — Fiber 200', cat: 'utilities', amount: 79, type: 'expense', billId: 'internet' },
  { id: 't1110', month: '2026-11', date: '2026-11-09', desc: 'School lunch money — Sofia', cat: 'kids', amount: 45, type: 'expense' },
  { id: 't1111', month: '2026-11', date: '2026-11-10', desc: 'StreamBox subscription', cat: 'entertainment', amount: 16, type: 'expense', billId: 'streaming' },
  { id: 't1112', month: '2026-11', date: '2026-11-11', desc: 'Farmers market vegetables', cat: 'groceries', amount: 92.75, type: 'expense' },
  { id: 't1113', month: '2026-11', date: '2026-11-12', desc: 'Electricity bill', cat: 'utilities', amount: 132.40, type: 'expense', billId: 'electric' },
  { id: 't1114', month: '2026-11', date: '2026-11-13', desc: 'Fuel — Shell station', cat: 'transport', amount: 45.20, type: 'expense' },
  { id: 't1115', month: '2026-11', date: '2026-11-14', desc: 'Cinema — family movie', cat: 'entertainment', amount: 32, type: 'expense' },
  { id: 't1116', month: '2026-11', date: '2026-11-15', desc: 'Salary — Mara Alvarez', cat: null, amount: 2600, type: 'income' },
  { id: 't1117', month: '2026-11', date: '2026-11-15', desc: 'Car loan payment', cat: 'transport', amount: 320, type: 'expense', billId: 'carloan' },
  { id: 't1118', month: '2026-11', date: '2026-11-16', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 58.30, type: 'expense' },
  { id: 't1119', month: '2026-11', date: '2026-11-17', desc: 'Dentist check-up — Leo', cat: 'health', amount: 120, type: 'expense' },
  { id: 't1120', month: '2026-11', date: '2026-11-18', desc: 'Sushi dinner — date night', cat: 'dining', amount: 56.20, type: 'expense' },
  { id: 't1121', month: '2026-11', date: '2026-11-19', desc: 'School supplies — notebooks', cat: 'kids', amount: 62.40, type: 'expense' },
  { id: 't1122', month: '2026-11', date: '2026-11-20', desc: 'Freelance design — invoice 114', cat: null, amount: 650, type: 'income' },
  { id: 't1123', month: '2026-11', date: '2026-11-20', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 74.10, type: 'expense' },
  { id: 't1124', month: '2026-11', date: '2026-11-21', desc: 'Pharmacy — vitamins', cat: 'health', amount: 24.90, type: 'expense' },
  { id: 't1125', month: '2026-11', date: '2026-11-22', desc: 'Bus passes — two kids', cat: 'transport', amount: 68, type: 'expense' },
  { id: 't1126', month: '2026-11', date: '2026-11-22', desc: 'Sunday roast ingredients', cat: 'groceries', amount: 49.85, type: 'expense' },
  { id: 't1127', month: '2026-11', date: '2026-11-23', desc: 'Haircut — Mara', cat: 'personal', amount: 35, type: 'expense' },
  { id: 't1128', month: '2026-11', date: '2026-11-24', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 81.60, type: 'expense' },
  { id: 't1129', month: '2026-11', date: '2026-11-24', desc: 'Takeaway Thai', cat: 'dining', amount: 34.80, type: 'expense' },
  { id: 't1130', month: '2026-11', date: '2026-11-25', desc: 'Kids shoes — Leo', cat: 'kids', amount: 58, type: 'expense' },
  { id: 't1131', month: '2026-11', date: '2026-11-25', desc: 'Fuel — Shell station', cat: 'transport', amount: 38.60, type: 'expense' },
  { id: 't1132', month: '2026-11', date: '2026-11-25', desc: 'Concert tickets — local band', cat: 'entertainment', amount: 68, type: 'expense' },
  { id: 't1133', month: '2026-11', date: '2026-11-26', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 66.45, type: 'expense' },
  { id: 't1134', month: '2026-11', date: '2026-11-26', desc: 'Birthday gift — grandma', cat: 'personal', amount: 42, type: 'expense' },
  { id: 't1135', month: '2026-11', date: '2026-11-26', desc: 'After-school activity fee', cat: 'kids', amount: 75, type: 'expense' },
  { id: 't1136', month: '2026-11', date: '2026-11-27', desc: 'Pharmacy — cold medicine', cat: 'health', amount: 18.50, type: 'expense' },
  { id: 't1137', month: '2026-11', date: '2026-11-27', desc: 'Fuel — Shell station', cat: 'transport', amount: 52.10, type: 'expense' },
  { id: 't1138', month: '2026-11', date: '2026-11-28', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 54.90, type: 'expense' },
  { id: 't1139', month: '2026-11', date: '2026-11-28', desc: 'Burger joint — Friday treat', cat: 'dining', amount: 48.60, type: 'expense' },
  { id: 't1140', month: '2026-11', date: '2026-11-29', desc: 'Bookshop — two novels', cat: 'entertainment', amount: 24.50, type: 'expense' },
  { id: 't1141', month: '2026-11', date: '2026-11-29', desc: 'Clothes — winter jacket', cat: 'personal', amount: 68.90, type: 'expense' },
  { id: 't1142', month: '2026-11', date: '2026-11-30', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 71.25, type: 'expense' },
  { id: 't1143', month: '2026-11', date: '2026-11-30', desc: 'Café brunch — Sunday', cat: 'dining', amount: 22.40, type: 'expense' },
  { id: 't1144', month: '2026-11', date: '2026-11-30', desc: 'Parking — city centre', cat: 'transport', amount: 18, type: 'expense' },
  { id: 't1145', month: '2026-11', date: '2026-11-30', desc: 'Neighbourhood bistro dinner', cat: 'dining', amount: 63.15, type: 'expense' },
  // ---- October 2026 ----
  { id: 't1001', month: '2026-10', date: '2026-10-01', desc: 'Salary — Mara Alvarez', cat: null, amount: 2600, type: 'income' },
  { id: 't1002', month: '2026-10', date: '2026-10-01', desc: 'Rent — Maple Street apartment', cat: 'housing', amount: 1450, type: 'expense', billId: 'rent' },
  { id: 't1003', month: '2026-10', date: '2026-10-03', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 88.10, type: 'expense' },
  { id: 't1004', month: '2026-10', date: '2026-10-05', desc: 'Home insurance premium', cat: 'housing', amount: 210, type: 'expense', billId: 'insurance' },
  { id: 't1005', month: '2026-10', date: '2026-10-07', desc: 'Electricity bill', cat: 'utilities', amount: 128.60, type: 'expense', billId: 'electric' },
  { id: 't1006', month: '2026-10', date: '2026-10-08', desc: 'Internet — Fiber 200', cat: 'utilities', amount: 79, type: 'expense', billId: 'internet' },
  { id: 't1007', month: '2026-10', date: '2026-10-10', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 72.45, type: 'expense' },
  { id: 't1008', month: '2026-10', date: '2026-10-12', desc: 'School trip — museum', cat: 'kids', amount: 95, type: 'expense' },
  { id: 't1009', month: '2026-10', date: '2026-10-14', desc: 'Fuel — Shell station', cat: 'transport', amount: 51.30, type: 'expense' },
  { id: 't1010', month: '2026-10', date: '2026-10-15', desc: 'Salary — Mara Alvarez', cat: null, amount: 2600, type: 'income' },
  { id: 't1011', month: '2026-10', date: '2026-10-15', desc: 'Car loan payment', cat: 'transport', amount: 320, type: 'expense', billId: 'carloan' },
  { id: 't1012', month: '2026-10', date: '2026-10-16', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 69.80, type: 'expense' },
  { id: 't1013', month: '2026-10', date: '2026-10-17', desc: 'Restaurant — anniversary', cat: 'dining', amount: 86.40, type: 'expense' },
  { id: 't1014', month: '2026-10', date: '2026-10-18', desc: 'Water bill', cat: 'utilities', amount: 44.10, type: 'expense', billId: 'water' },
  { id: 't1015', month: '2026-10', date: '2026-10-19', desc: 'Pharmacy — prescription', cat: 'health', amount: 31.20, type: 'expense' },
  { id: 't1016', month: '2026-10', date: '2026-10-20', desc: 'Freelance design — invoice 109', cat: null, amount: 480, type: 'income' },
  { id: 't1017', month: '2026-10', date: '2026-10-21', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 81.25, type: 'expense' },
  { id: 't1018', month: '2026-10', date: '2026-10-22', desc: 'Cinema — family movie', cat: 'entertainment', amount: 30, type: 'expense' },
  { id: 't1019', month: '2026-10', date: '2026-10-23', desc: 'School uniforms — two sets', cat: 'kids', amount: 124, type: 'expense' },
  { id: 't1020', month: '2026-10', date: '2026-10-24', desc: 'Takeaway pizza', cat: 'dining', amount: 26.90, type: 'expense' },
  { id: 't1021', month: '2026-10', date: '2026-10-25', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 66.70, type: 'expense' },
  { id: 't1022', month: '2026-10', date: '2026-10-26', desc: 'Fuel — Shell station', cat: 'transport', amount: 44.80, type: 'expense' },
  { id: 't1023', month: '2026-10', date: '2026-10-27', desc: 'Haircut — Daniel', cat: 'personal', amount: 28, type: 'expense' },
  { id: 't1024', month: '2026-10', date: '2026-10-28', desc: 'Phone bill', cat: 'utilities', amount: 85, type: 'expense', billId: 'phone' },
  { id: 't1025', month: '2026-10', date: '2026-10-29', desc: 'Bookshop — kids books', cat: 'entertainment', amount: 19.90, type: 'expense' },
  { id: 't1026', month: '2026-10', date: '2026-10-30', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 59.30, type: 'expense' },
  { id: 't1027', month: '2026-10', date: '2026-10-31', desc: 'Halloween treats', cat: 'dining', amount: 41.20, type: 'expense' },
  // ---- September 2026 ----
  { id: 't0901', month: '2026-09', date: '2026-09-01', desc: 'Salary — Mara Alvarez', cat: null, amount: 2600, type: 'income' },
  { id: 't0902', month: '2026-09', date: '2026-09-01', desc: 'Rent — Maple Street apartment', cat: 'housing', amount: 1450, type: 'expense', billId: 'rent' },
  { id: 't0903', month: '2026-09', date: '2026-09-04', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 79.60, type: 'expense' },
  { id: 't0904', month: '2026-09', date: '2026-09-05', desc: 'Home insurance premium', cat: 'housing', amount: 210, type: 'expense', billId: 'insurance' },
  { id: 't0905', month: '2026-09', date: '2026-09-08', desc: 'Internet — Fiber 200', cat: 'utilities', amount: 79, type: 'expense', billId: 'internet' },
  { id: 't0906', month: '2026-09', date: '2026-09-10', desc: 'School term fees', cat: 'kids', amount: 180, type: 'expense' },
  { id: 't0907', month: '2026-09', date: '2026-09-11', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 68.25, type: 'expense' },
  { id: 't0908', month: '2026-09', date: '2026-09-12', desc: 'Electricity bill', cat: 'utilities', amount: 121.80, type: 'expense', billId: 'electric' },
  { id: 't0909', month: '2026-09', date: '2026-09-15', desc: 'Salary — Mara Alvarez', cat: null, amount: 2600, type: 'income' },
  { id: 't0910', month: '2026-09', date: '2026-09-15', desc: 'Car loan payment', cat: 'transport', amount: 320, type: 'expense', billId: 'carloan' },
  { id: 't0911', month: '2026-09', date: '2026-09-16', desc: 'Fuel — Shell station', cat: 'transport', amount: 47.50, type: 'expense' },
  { id: 't0912', month: '2026-09', date: '2026-09-17', desc: 'Dentist check-up — Mara', cat: 'health', amount: 95, type: 'expense' },
  { id: 't0913', month: '2026-09', date: '2026-09-18', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 74.90, type: 'expense' },
  { id: 't0914', month: '2026-09', date: '2026-09-19', desc: 'Restaurant — family dinner', cat: 'dining', amount: 64.30, type: 'expense' },
  { id: 't0915', month: '2026-09', date: '2026-09-20', desc: 'Freelance design — invoice 104', cat: null, amount: 390, type: 'income' },
  { id: 't0916', month: '2026-09', date: '2026-09-22', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 71.40, type: 'expense' },
  { id: 't0916b', month: '2026-09', date: '2026-09-23', desc: 'Takeaway Thai', cat: 'dining', amount: 31.50, type: 'expense' },
  { id: 't0916c', month: '2026-09', date: '2026-09-12', desc: 'Haircut — Daniel', cat: 'personal', amount: 32, type: 'expense' },
  { id: 't0916d', month: '2026-09', date: '2026-09-25', desc: 'Clothes — school shoes', cat: 'personal', amount: 54.90, type: 'expense' },
  { id: 't0916e', month: '2026-09', date: '2026-09-27', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 67.30, type: 'expense' },
  { id: 't0917', month: '2026-09', date: '2026-09-24', desc: 'Cinema — family movie', cat: 'entertainment', amount: 28, type: 'expense' },
  { id: 't0918', month: '2026-09', date: '2026-09-26', desc: 'Water bill', cat: 'utilities', amount: 42.60, type: 'expense', billId: 'water' },
  { id: 't0919', month: '2026-09', date: '2026-09-28', desc: 'Phone bill', cat: 'utilities', amount: 85, type: 'expense', billId: 'phone' },
  { id: 't0920', month: '2026-09', date: '2026-09-30', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 63.85, type: 'expense' },
];

// Recurring bills. paidThisMonth mirrors the seed transactions above:
// a paid bill already has its transaction in TRANSACTIONS.
export const BILLS = [
  { id: 'rent', name: 'Rent — Maple Street', cat: 'housing', amount: 1450, dueDay: 1, autopay: true, paid: true },
  { id: 'insurance', name: 'Home insurance', cat: 'housing', amount: 210, dueDay: 5, autopay: true, paid: true },
  { id: 'internet', name: 'Internet — Fiber 200', cat: 'utilities', amount: 79, dueDay: 8, autopay: true, paid: true },
  { id: 'streaming', name: 'StreamBox subscription', cat: 'entertainment', amount: 16, dueDay: 10, autopay: true, paid: true },
  { id: 'electric', name: 'Electricity', cat: 'utilities', amount: 132.40, dueDay: 12, autopay: false, paid: true },
  { id: 'carloan', name: 'Car loan payment', cat: 'transport', amount: 320, dueDay: 15, autopay: true, paid: true },
  { id: 'water', name: 'Water bill', cat: 'utilities', amount: 46.30, dueDay: 18, autopay: false, paid: false },
  { id: 'phone', name: 'Mobile phones — 2 lines', cat: 'utilities', amount: 85, dueDay: 20, autopay: false, paid: false },
  { id: 'gym', name: 'City gym membership', cat: 'health', amount: 39, dueDay: 3, autopay: true, paid: true },
];

// Savings goals. monthly is the planned contribution each month.
export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', note: 'Six months of essentials, for peace of mind', target: 10000, saved: 8200, monthly: 400, color: '#2e6b4f' },
  { id: 'vacation', name: 'Family vacation — the coast', note: 'A week by the sea next summer', target: 2400, saved: 1450, monthly: 200, color: '#5b7fa6' },
  { id: 'car', name: 'Next family car', note: 'Replace the old hatchback in 2027', target: 6000, saved: 3200, monthly: 350, color: '#7a6aa8' },
  { id: 'repairs', name: 'Home repairs', note: 'Roof fix and a new water heater', target: 3000, saved: 900, monthly: 150, color: '#d98e32' },
];

// Practical money tips shown on the dashboard, written for a household.
export const TIPS = [
  { title: 'Shop with a list, once a week', body: 'The Alvarez family spends $699.80 on groceries this month across ten shops. One planned weekly shop, with a list, keeps impulse buys — and the total — down.' },
  { title: 'Pay yourself first', body: 'Move the savings amount out on payday, before spending starts. This household saves $1,100 a month across four goals and never misses it.' },
  { title: 'One streaming service at a time', body: 'Rotate subscriptions month by month instead of paying for all of them at once. StreamBox costs $16 a month — $192 a year for one service.' },
];
