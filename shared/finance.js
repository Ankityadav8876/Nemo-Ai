const categories = [
  "Housing",
  "Food & dining",
  "Shopping",
  "Transport",
  "Entertainment",
  "Groceries",
  "Utilities",
  "Subscriptions",
  "Healthcare",
  "Debt",
  "Other",
];
const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const formatMoney = (amount) => rupees.format(amount);
const createWorkspace = () => ({
  profile: {},
  limits: {},
  entries: [],
  goals: [],
  prefs: {},
  threads: [],
  budget: 0,
  ready: false,
});
// Add whole paise so rounding does not accumulate across the statement.
function sumAmounts(records) {
  return (
    records.reduce(
      (paise, record) => paise + Math.round(record.amount * 100),
      0,
    ) / 100
  );
}

// Debt payments come from the commitments step, not the category fields.
const expenseFields = categories.filter((category) => category !== "Debt");
function getMonthlyEstimate(profile) {
  const expected =
    Number(profile.income || 0) + Number(profile.additional || 0);
  const planned = [...expenseFields, "payment", "regular"].reduce(
    (total, field) => total + Number(profile[field] || 0),
    0,
  );
  return { expected, planned, surplus: expected - planned };
}
function getMonthlySummary(data, month = dateKey().slice(0, 7)) {
  const entries = data.entries
    .filter((x) => x.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date));
  const groups = categories
    .map((name) => ({
      name,
      amount: sumAmounts(entries.filter((x) => x.category === name)),
    }))
    .filter((x) => x.amount)
    .sort((a, b) => b.amount - a.amount);
  const spent = sumAmounts(groups),
    income = sumAmounts(entries.filter((x) => x.category === "Income"));
  const left = data.budget - spent,
    balance = income - spent;
  const over = groups.find(
    (x) => data.limits[x.name] && x.amount > data.limits[x.name],
  );
  const insight = over
    ? over.name +
      " is " +
      formatMoney(over.amount - data.limits[over.name]) +
      " over budget."
    : groups.length
      ? groups[0].name +
        " is your largest expense at " +
        formatMoney(groups[0].amount) +
        ", or " +
        Math.round((groups[0].amount / spent) * 100) +
        "% of spending."
      : "Record your first expense to see where your money goes.";
  return { entries, groups, spent, income, left, balance, insight };
}
module.exports = {
  getMonthlyEstimate,
  expenseFields,
  categories,
  dateKey,
  id,
  formatMoney,
  createWorkspace,
  sumAmounts,
  getMonthlySummary,
};
