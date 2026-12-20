const express = require("express");
const router = express.Router();
const { fail } = require("../http");
const parseStatement = require("../services/parseStatement");
router.post(
  "/statement",
  express.raw({ type: "application/pdf", limit: "8mb" }),
  async (req, res) => {
    if (
      !Buffer.isBuffer(req.body) ||
      !req.body.subarray(0, 5).equals(Buffer.from("%PDF-"))
    )
      return fail(res, "Choose a PDF document.");
    const { PDFParse } = require("pdf-parse");
    const pdf = new PDFParse({ data: req.body });
    try {
      const { text } = await pdf.getText({ first: 40 });
      const entries = parseStatement(text);
      if (!entries.length)
        return fail(
          res,
          "No transactions found. Try an unlocked, text-based statement with dated rows.",
        );
      const preview = await pdf
        .getScreenshot({ first: 1, desiredWidth: 620 })
        .catch(() => null);
      res.json({ entries, preview: preview?.pages[0]?.dataUrl });
    } catch {
      return fail(
        res,
        "Unable to read PDF. Check that it is unlocked and contains selectable text.",
      );
    } finally {
      await pdf.destroy();
    }
  },
);
module.exports = router;
