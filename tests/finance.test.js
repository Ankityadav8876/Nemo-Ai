const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getMonthlySummary,
  dateKey,
  getMonthlyEstimate,
  createWorkspace,
  sumAmounts,
} = require("../shared/finance");
const { getLocalReply } = require("../shared/localReply");
const { createDemoWorkspace } = require("../src/data/demoWorkspace");
test("account totals and changing category context", () => {
  const d = createDemoWorkspace(),
    m = dateKey().slice(0, 7);
  assert.equal(getMonthlySummary(d, m).spent, 33850);
  assert.equal(getMonthlySummary(d, "1999-01").income, 0);
  assert.match(getLocalReply(d, m, [{ text: "subscriptions?" }]), /649/);
  d.entries = d.entries.filter((x) => x.name !== "Netflix");
  assert.match(
    getLocalReply(d, m, [{ text: "subscriptions?" }]),
    /No Subscriptions/,
  );
});

test("estimates count monthly debt payments once and leave the ledger alone", () => {
  const workspace = createWorkspace();
  workspace.profile = {
    income: "42000",
    additional: "3000",
    Housing: "15000",
    debt: "80000",
    payment: "2000",
    regular: "500",
  };
  assert.deepEqual(getMonthlyEstimate(workspace.profile), {
    expected: 45000,
    planned: 17500,
    surplus: 27500,
  });
  assert.equal(getMonthlySummary(workspace).balance, 0);
});

test("small transactions are summed in paise", () => {
  assert.equal(sumAmounts([{ amount: 0.1 }, { amount: 0.2 }]), 0.3);
});

test("a category over its limit takes priority in the dashboard insight", () => {
  const workspace = createDemoWorkspace();
  workspace.limits.Shopping = 100;
  assert.match(getMonthlySummary(workspace).insight, /Shopping.*over budget/);
});
