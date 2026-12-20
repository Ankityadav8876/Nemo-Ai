const { categories, getMonthlySummary, formatMoney } = require("./finance");
function getLocalReply(data, month, messages) {
  const { groups, balance, left, income, spent, insight } = getMonthlySummary(
    data,
    month,
  );
  const p = data.profile,
    q = messages[messages.length - 1].text.toLowerCase();
  const category = (t) =>
    categories.find(
      (c) =>
        t.includes(c.toLowerCase().split(/[ &]/)[0].slice(0, 5)) ||
        (c === "Housing" && /rent/.test(t)),
    );
  const cat =
    category(q) ||
    (/that|those|it\b|this category/.test(q) &&
      messages
        .slice(0, -1)
        .reverse()
        .map((m) => category(m.text.toLowerCase()))
        .find(Boolean));
  const amount = groups.find((g) => g.name === cat)?.amount;
  if (/commit/.test(q))
    return (
      "Monthly repayment: " +
      (p.payment ? formatMoney(p.payment) : "unknown") +
      ". Other commitments: " +
      (p.commitments || "unspecified") +
      ". " +
      insight
    );
  if (/reduce|cut|less|trim/.test(q)) {
    const item = groups.find((x) =>
      cat
        ? x.name === cat
        : [
            "Shopping",
            "Entertainment",
            "Food & dining",
            "Subscriptions",
          ].includes(x.name),
    );
    return item
      ? "You spent " +
          formatMoney(item.amount) +
          " on " +
          item.name +
          ". A 10% cut would free up " +
          formatMoney(item.amount * 0.1) +
          " this month."
      : "Which expense would you like to review? " + insight;
  }
  if (cat)
    return amount
      ? cat +
          " totals " +
          formatMoney(amount) +
          (data.limits[cat]
            ? " against a " + formatMoney(data.limits[cat]) + " limit."
            : ".")
      : "No " + cat + " entries recorded for " + month + ".";
  if (/most|biggest|largest|where|breakdown/.test(q))
    return (
      insight +
      " " +
      groups
        .slice(1, 4)
        .map((x) => x.name + " " + formatMoney(x.amount))
        .join(", ")
    );
  if (/goal/.test(q))
    return (
      data.goals
        .map(
          (g) =>
            g.name +
            ": " +
            formatMoney(Math.max(0, g.amount - g.saved)) +
            " left to save.",
        )
        .join(" ") || "Add a savings goal so I can track it."
    );
  if (/budget/.test(q))
    return data.budget
      ? formatMoney(Math.abs(left)) +
          (left < 0 ? " over" : " left in") +
          " your " +
          formatMoney(data.budget) +
          " budget."
      : "Set a monthly budget first.";
  if (!income)
    return (
      "I see " +
      formatMoney(spent) +
      " in recorded expenses. Add income for " +
      month +
      " so I can compare the two."
    );
  const base =
    "You recorded " +
    formatMoney(income) +
    " in income and " +
    formatMoney(spent) +
    " in expenses, leaving " +
    formatMoney(balance) +
    ".";
  if (/sav/.test(q))
    return (
      base +
      (data.budget
        ? " If you spend your remaining budget, the estimated surplus is " +
          formatMoney(Math.max(0, balance - Math.max(left, 0))) +
          ". Check unpaid bills before setting money aside."
        : " What expenses are still due?")
    );
  if (/afford|spend more|\d/.test(q)) {
    const n = Number(q.replace(/,/g, "").match(/\d+(\.\d+)?/)?.[0]);
    return (
      base +
      (n
        ? " Spending " +
          formatMoney(n) +
          " would leave " +
          formatMoney(balance - n) +
          (data.budget
            ? " and put you " +
              formatMoney(Math.abs(left - n)) +
              (left < n ? " over" : " under") +
              " budget."
            : ".")
        : " What amount are you considering?")
    );
  }
  return /left|earn|spent|balance|income|expense|spend/.test(q)
    ? base
    : "What would you like to explore for " +
        month +
        " — your balance, top expenses, budget or savings goals?";
}
module.exports = { getLocalReply };
