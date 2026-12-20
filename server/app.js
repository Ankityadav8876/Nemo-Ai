const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { handleError } = require("./http");
const { authenticate, requireSession } = require("./routes/auth");
const app = express();
if (process.env.TRUST_RENDER_PROXY === "1") app.set("trust proxy", 1);
app.get("/health", (_req, res) => res.json({ service: "nemo", status: "ok" }));
app.use(express.static("dist"));
app.use(
  "/api",
  require("cors")({ origin: /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/ }),
  express.json({ limit: "2mb" }),
  rateLimit({ limit: 250, windowMs: 60000 }),
);

app.post("/api/signup", authenticate("signup"));
app.post("/api/login", authenticate("login"));
app.use("/api", requireSession);
app.use("/api", require("./routes/workspace"));
app.use("/api", require("./routes/statement"));
app.use("/api", require("./routes/chat"));
app.use(handleError);
module.exports = app;
