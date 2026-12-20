const express = require("express");
const router = express.Router();
const { fail } = require("../http");
const { users } = require("../database");
const { isValidWorkspace } = require("../services/validation");
router.get("/me", (req, res) => {
  const { email, data, revision } = req.user;
  res.json({ email, data, revision });
});
router.post("/logout", async (req, res) => {
  await users.updateOne(req.session, { $unset: { token: 1 } });
  res.json({});
});
router.delete("/me", async (req, res) => {
  await users.deleteOne(req.session);
  res.json({});
});
router.put("/me", async (req, res) => {
  const { data, revision } = req.body;
  if (!isValidWorkspace(data))
    return fail(res, "Check your amounts and dates.");
  // Include the version in the write so concurrent edits cannot silently overwrite one another.
  const conflict = "Your data changed. Reopen the app to refresh.";
  if (revision !== req.user.revision) return fail(res, conflict, 409);
  const result = await users.updateOne(
    { ...req.session, revision },
    { $set: { data }, $inc: { revision: 1 } },
  );
  if (!result.modifiedCount) return fail(res, conflict, 409);
  res.json({ revision: revision + 1 });
});
module.exports = router;
