const { id, dateKey } = require("../../shared/finance");
const rules = [
  [/rent|housing/i, "Housing"],
  [/swiggy|zomato|restaurant|cafe|food/i, "Food & dining"],
  [/amazon|flipkart|myntra/i, "Shopping"],
  [/uber|ola\b|fuel|metro/i, "Transport"],
  [/netflix|spotify|subscription/i, "Subscriptions"],
  [/grocery|bigbasket|mart/i, "Groceries"],
  [/hospital|pharma/i, "Healthcare"],
  [/electric|broadband|mobile bill/i, "Utilities"],
  [/emi\b|loan/i, "Debt"],
  [/movie|cinema/i, "Entertainment"],
];
const monthNames = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const datedRow = /^(\d{1,4})[.\/ -](\d{1,2}|[a-z]{3})[.\/ -](\d{2,4})\s+(.+)/i;
const amountPattern =
  /(?:^|\s)(?:INR\s*|₹\s*|Rs\.?\s*)?([+-]?[\d,]+\.\d{2}|[+-]?\d[\d,]*)(?:\s*(CR|DR)\b)?(?=\s|$)/gi;

function parseDate(first, middle, last) {
  const [day, yearText] = first.length === 4 ? [last, first] : [first, last];
  const year = Number(yearText.length === 2 ? "20" + yearText : yearText);
  const month = Number(middle) || monthNames.indexOf(middle.toLowerCase()) + 1;
  const date = new Date(year, month - 1, Number(day));
  // Date rolls impossible days into the next month. Don't silently move a transaction.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== Number(day)
  )
    return null;
  return dateKey(date);
}

function readAmounts(body, columns) {
  const matches = Array.from(body.matchAll(amountPattern));
  if (!matches.length) return null;

  // With no header, two trailing decimal amounts usually mean payment and balance.
  const hasBalance =
    matches.length > 1 &&
    matches.slice(-2).every((match) => match[1].includes("."));
  const cells = matches.slice(-(columns.length || (hasBalance ? 2 : 1)));
  const name = body.slice(0, cells[0].index).trim();
  if (!name || /opening balance|closing balance/i.test(name)) return null;

  const hasColumns = columns.length === cells.length;
  const index = hasColumns
    ? cells.findIndex(
        (cell, i) =>
          columns[i] !== "balance" && Number(cell[1].replaceAll(",", "")) !== 0,
      )
    : 0;
  if (index < 0) return null;

  const [, raw, tag] = cells[index];
  const amount = Math.abs(Number(raw.replaceAll(",", "")));
  if (!amount || !Number.isFinite(amount)) return null;

  let income;
  if (hasColumns) income = /credit|deposit/.test(columns[index]);
  else if (tag) income = tag.toLowerCase() === "cr";
  else if (/^[+-]/.test(raw)) income = raw.startsWith("+");
  else income = /salary|credit|deposit|refund|\bcr\b/i.test(name);

  const expenseCategory =
    rules.find(([pattern]) => pattern.test(name))?.[1] || "Other";
  return {
    name: name.slice(0, 120),
    amount,
    category: income ? "Income" : expenseCategory,
  };
}

function parseStatement(text) {
  const entries = [];
  let columns = [];
  for (const line of text.split(/\r?\n/)) {
    if (/debit|withdrawal/i.test(line) && /credit|deposit/i.test(line)) {
      columns = line
        .toLowerCase()
        .match(/debit|credit|withdrawal|deposit|balance/g);
      continue;
    }
    const match = line.trim().match(datedRow);
    if (!match) continue;
    const [, first, middle, last, body] = match;
    const date = parseDate(first, middle, last);
    if (!date) continue;
    const payment = readAmounts(body, columns);
    if (payment)
      entries.push({ id: id(), date, ...payment, frequency: "Once" });
  }
  return entries;
}

module.exports = parseStatement;
