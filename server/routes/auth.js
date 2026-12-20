const { users } = require("../database");
const { fail } = require("../http");
const { createWorkspace } = require("../../shared/finance");
const crypto = require("node:crypto"),
  derive = require("node:util").promisify(crypto.scrypt);
const hash = (t) => crypto.createHash("sha256").update(t).digest("hex");
const random = () => crypto.randomBytes(32).toString("hex");
function authenticate(action) {
  return async function handleCredentials(req, res) {
    const email = String(req.body.email || "")
        .trim()
        .toLowerCase(),
      { password } = req.body;
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    )
      return fail(res, "Use a valid email and 8–128 character password.");
    const token = random(),
      session = {
        token: hash(token),
        expires: new Date(Date.now() + 30 * 86400000),
      };
    let user;
    if (action === "signup") {
      const salt = random(),
        key = await derive(password, salt, 64);
      user = {
        email,
        salt,
        key: key.toString("hex"),
        ...session,
        data: createWorkspace(),
        revision: 0,
      };
      try {
        await users.insertOne(user);
      } catch (e) {
        if (e.code === 11000)
          return fail(res, "This account already exists. Sign in instead.");
        throw e;
      }
    } else {
      user = await users.findOne({ email });
      const key = await derive(password, user?.salt || random(), 64);
      if (!user || !crypto.timingSafeEqual(key, Buffer.from(user.key, "hex")))
        return fail(res, "Incorrect email or password.", 401);
      await users.updateOne({ _id: user._id }, { $set: session });
    }
    res.json({ token, email, data: user.data, revision: user.revision });
  };
}
async function requireSession(req, res, next) {
  req.session = {
    token: hash(req.get("authorization") || ""),
    expires: { $gt: new Date() },
  };
  req.user = await users.findOne(req.session);
  if (!req.user) return fail(res, "Please sign in again.", 401);
  next();
}
module.exports = { authenticate, requireSession };
