const PDF = require("pdfkit");
const fs = require("node:fs");
const { dateKey } = require("../shared/finance");
const pdf = new PDF({ size: "A4", margin: 42 });
pdf.pipe(fs.createWriteStream("Sample-statement.pdf"));
pdf
  .fillColor("#235ad8")
  .font("Helvetica-Bold")
  .fontSize(25)
  .text("Nemo   /   Sample statement");
pdf
  .moveDown()
  .fillColor("#30425f")
  .fontSize(12)
  .text("FICTIONAL DATA     |     INR     |     " + dateKey().slice(0, 7));
pdf
  .moveDown()
  .font("Helvetica")
  .text(
    "For testing the statement importer. This document represents no real account.",
  );
const rows = [
  ["Salary credit", 65000],
  ["Housing rent", -16000],
  ["Uber", -240],
  ["Netflix", -649],
  ["BigBasket", -2400],
  ["Swiggy", -620],
  ["Amazon", -1350],
  ["Electric bill", -1610],
  ["Freelance deposit", 8000],
];
pdf
  .fontSize(11)
  .font("Courier-Bold")
  .text(
    "Date        Description            Debit      Credit      Balance",
    42,
    190,
  );
let balance = 0;
pdf.font("Courier");
rows.forEach(([name, v], i) => {
  balance += v;
  const date =
    dateKey().slice(0, 8) +
    String(Math.min(i + 1, new Date().getDate())).padStart(2, "0");
  pdf.text(
    date +
      "  " +
      name.padEnd(18) +
      Math.max(0, -v).toFixed(2).padStart(10) +
      Math.max(0, v).toFixed(2).padStart(12) +
      balance.toFixed(2).padStart(13),
    42,
    225 + i * 29,
  );
});
pdf
  .font("Helvetica-Bold")
  .fontSize(12)
  .text("Closing balance    INR " + balance.toFixed(2), 42, 530);
pdf.end();
