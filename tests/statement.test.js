const test = require("node:test");
const assert = require("node:assert/strict");
const parse = require("../server/services/parseStatement");
test("debit and credit columns", () => {
  const rows = parse(
    "Date Particulars Debit Credit Balance\n01-02-2026 Uber 250.00 0.00 1000.00\n02/02/26 Salary 0.00 12,000.00 13000.00",
  );
  assert.deepEqual(
    rows.map((x) => [x.category, x.amount]),
    [
      ["Transport", 250],
      ["Income", 12000],
    ],
  );
});

test("statement dates accept month names and ISO dates without rolling invalid days forward", () => {
  const entries = parse(
    "05-Feb-26 Uber 135.00 DR\n31-Feb-26 Rent 100.00 DR\n2026-03-01 Payroll 25000.00 CR",
  );
  assert.deepEqual(
    entries.map(({ date, category }) => [date, category]),
    [
      ["2026-02-05", "Transport"],
      ["2026-03-01", "Income"],
    ],
  );
});
