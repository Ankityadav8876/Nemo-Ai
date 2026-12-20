const express = require("express");
const router = express.Router();
const { fail } = require("../http");
const { getChatResponse } = require("../services/chat");
router.post("/chat", async (req, res) => {
  const { messages, month } = req.body,
    workspace = req.user.data;
  if (
    !Array.isArray(messages) ||
    !messages.length ||
    messages.some((m) => typeof m.text !== "string") ||
    !/^\d{4}-\d\d$/.test(month)
  )
    return fail(res, "Enter a question.");
  res.json(await getChatResponse(workspace, month, messages));
});
module.exports = router;
