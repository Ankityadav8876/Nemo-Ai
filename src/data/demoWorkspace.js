const { createWorkspace, dateKey, id } = require("../../shared/finance");
function createDemoWorkspace() {
  const rows = [
    ["Swiggy", 480, "Food & dining", 0],
    ["Uber", 235, "Transport", 0],
    ["Amazon", 2499, "Shopping", 1],
    ["Monthly salary", 85000, "Income", 1],
    ["Netflix", 649, "Subscriptions", 2],
    ["BigBasket", 3240, "Groceries", 3],
    ["Weekend dinner", 2040, "Food & dining", 4],
    ["Metro card", 1500, "Transport", 5],
    ["Myntra", 3250, "Shopping", 6],
    ["Electricity", 1957, "Utilities", 7],
    ["House rent", 18000, "Housing", 9],
  ];
  return {
    ...createWorkspace(),
    ready: true,
    profile: {
      name: "Ankit Yadav",
      savings: "120000",
      source: "Salary",
      income: "85000",
      focus: "Build savings",
    },
    budget: 50000,
    limits: {
      Housing: 20000,
      Shopping: 8000,
      "Food & dining": 6000,
      Transport: 3500,
    },
    entries: rows.map(([name, amount, category, daysAgo]) => ({
      name,
      amount,
      category,
      date:
        dateKey().slice(0, 8) +
        String(Math.max(1, new Date().getDate() - daysAgo)).padStart(2, "0"),
      id: id(),
      frequency: "Once",
    })),
    goals: [
      { name: "Japan trip", amount: 150000, saved: 90000, id: id() },
      { name: "Emergency fund", amount: 200000, saved: 30000, id: id() },
    ],
  };
}
module.exports = { createDemoWorkspace };
