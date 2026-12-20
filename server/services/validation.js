const { categories } = require("../../shared/finance");
const allowedCategories = new Set([...categories, "Income"]);
function isPositiveAmount(value) {
  return Number.isFinite(value) && value > 0 && value < 1e12;
}
function isNamedRecord(record) {
  return (
    isPositiveAmount(record?.amount) &&
    typeof record.name === "string" &&
    record.name.trim().length > 0
  );
}
function isTransaction(entry) {
  return (
    isNamedRecord(entry) &&
    allowedCategories.has(entry.category) &&
    /^\d{4}-\d\d-\d\d$/.test(entry.date)
  );
}
function isGoal(goal) {
  return isNamedRecord(goal) && Number.isFinite(goal.saved) && goal.saved >= 0;
}
function isValidWorkspace(data) {
  if (!data?.profile || !data.limits || !data.prefs) return false;
  return (
    Array.isArray(data.entries) &&
    data.entries.every(isTransaction) &&
    Array.isArray(data.goals) &&
    data.goals.every(isGoal) &&
    Array.isArray(data.threads) &&
    (data.budget === 0 || isPositiveAmount(data.budget))
  );
}
module.exports = { isValidWorkspace };
