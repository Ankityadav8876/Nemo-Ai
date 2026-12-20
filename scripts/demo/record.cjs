// Record a mobile-width end-to-end test against a disposable local database.
const fs = require("node:fs");
const { chromium } = require("playwright");
const { once } = require("node:events");
const { setTimeout: wait } = require("node:timers/promises");
const crypto = require("node:crypto");
const dir = ".local/video";
const run = crypto.randomUUID();
process.env.MONGODB_URI = "mongodb://127.0.0.1:27028/nemo_walkthrough";
process.env.HOST = "127.0.0.1";
process.env.PORT = "0";
delete process.env.AI_KEY;
const { start, client } = require("../../server");
const email = "ankit." + run.slice(0, 4) + "@example.test";
const assert = require("node:assert/strict");
const testOnly = process.argv.includes("--check");
const pause = (ms) => wait(testOnly ? Math.min(180, ms) : ms);

async function record() {
  fs.mkdirSync(dir, { recursive: true });
  const server = await start();
  if (!server.listening) await once(server, "listening");
  let browser, page;
  const scenes = [];
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true });
    page = await browser.newPage({
      viewport: { width: 404, height: 870 },
      deviceScaleFactor: 1.25,
      locale: "en-IN",
      reducedMotion: "no-preference",
    });
    page.setDefaultTimeout(7000);
    page.on("pageerror", (e) => console.error(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) console.error(r.status(), r.url());
    });
    await page.addInitScript(() => {
      document.addEventListener("pointerdown", (event) => {
        const halo = document.createElement("div");
        halo.style.cssText =
          "position:fixed;pointer-events:none;z-index:9999;border-radius:50%;width:36px;height:36px;background:#609fff66;border:2px solid #2869fc;left:" +
          (event.clientX - 18) +
          "px;top:" +
          (event.clientY - 18) +
          "px";
        document.body.appendChild(halo);
        halo.animate(
          [{ transform: "scale(.5)" }, { transform: "scale(1.6)", opacity: 0 }],
          { duration: 460 },
        ).onfinish = () => halo.remove();
      });
    });
    const url = "http://127.0.0.1:" + server.address().port;
    const btn = (name) =>
      page.getByRole("button", { name, exact: typeof name === "string" });
    const click = async (name) => {
      await btn(name).click();
      await pause(420);
    };
    const field = async (name, value, secret = false) => {
      const box = page.getByRole("textbox", { name, exact: true });
      await box.click();
      await box.fill("");
      if (secret || testOnly) await box.fill(value);
      else await box.pressSequentially(value, { delay: 70 });
      await pause(320);
    };
    const see = (text) =>
      page
        .getByText(text, { exact: true })
        .first()
        .waitFor({ state: "visible" });
    const next = () => click("Save and continue");
    const scene = async (title, action) => {
      const index = scenes.length;
      console.log(index, title);
      const frames = [];
      const start = Date.now();
      let done = false;
      const recording = (async () => {
        while (!done && !testOnly) {
          const time = Date.now() - start;
          const buf = await page.screenshot({
            type: "jpeg",
            quality: 91,
            timeout: 10000,
          });
          const file = index + "-" + frames.length + ".jpg";
          fs.writeFileSync(dir + "/" + file, buf);
          frames.push({ file, time });
          await wait(Math.max(0, 105 - (Date.now() - start - time)));
        }
      })();
      try {
        await action();
        await pause(1150);
      } finally {
        done = true;
        await recording;
      }
      scenes.push({ frames, elapsed: Date.now() - start });
      if (!testOnly)
        fs.writeFileSync(dir + "/take.json", JSON.stringify(scenes));
    };
    await page.goto(url);
    await see("Available balance");
    await scene("intro", async () => {
      await pause(1200);
      await click("Sign in");
      await click("Create a new account");
      await see("Create your account");
    });
    await scene("signup", async () => {
      await field("Email", email);
      await field("Password", run, true);
      await click("Create account");
      await see("Step 1 of 5");
      await field("Your name", "Ankit");
      await click("Employed");
    });
    await scene("profile", async () => {
      await next();
      await field("Monthly take-home pay (₹)", "65000");
      await field("Primary income source", "Salary");
      await click("Monthly");
      await pause(550);
      await click("Import bank statement");
    });
    await scene("pdf", async () => {
      const picker = page.waitForEvent("filechooser");
      await click("Select PDF");
      await (await picker).setFiles("Sample-statement.pdf");
      await click("Upload and preview");
      await see("9 transactions found");
      await pause(900);
      await click(/^Uber /);
      await see("Edit transaction");
      await click("Save");
      await btn("Import reviewed transactions").scrollIntoViewIfNeeded();
      await pause(900);
      await click("Import reviewed transactions");
      await see("Step 2 of 5");
    });
    await scene("plan", async () => {
      await next();
      await field("Housing (₹)", "16000");
      await next();
      await field("Current savings (₹)", "20000");
      await next();
      await click("Build savings");
      await click("Overspending");
      await click("Finish setup");
      await see("₹50,131");
    });
    await scene("dashboard", async () => {
      await pause(2100);
      await page.mouse.move(220, 620);
      for (let i = 0; i < 9; i++) {
        await page.mouse.wheel(0, 52);
        await wait(65);
      }
      await pause(920);
      await click("Activity");
      await see("Import PDF");
    });
    await scene("lunch", async () => {
      await click("Add");
      await field("Amount (₹)", "131");
      await field("Description", "Lunch");
      await click("Save");
      await click("Home");
      await see("₹50,000");
    });
    await scene("budget", async () => {
      await click("Budgets");
      await click(/^Monthly /);
      await field("Amount (₹)", "30000");
      await click("Save");
      await see("₹7,000 left");
      await pause(650);
      await click("Home");
      await see("₹7,000 left of ₹30,000");
    });
    await scene("goal", async () => {
      await click("Goals");
      await click("Add goal");
      await field("Target (₹)", "50000");
      await field("Goal name", "Emergency fund");
      await field("Saved so far (₹)", "20000");
      await click("Save");
      await see("40%");
    });
    await scene("chat", async () => {
      await click("Ask Nemo");
      await pause(950);
      await click("Can I afford ₹2,000?");
      await page.getByText(/₹5,000 under budget/).waitFor();
      await pause(1250);
    });
    await scene("history", async () => {
      const input = page.getByPlaceholder("Ask about your money…");
      await input.pressSequentially("Where did I spend the most?", {
        delay: testOnly ? 1 : 52,
      });
      await click("Send");
      await page.getByText(/Housing is your largest/).waitFor();
      await pause(630);
      await click("History");
      await click("Can I afford ₹2,000?");
    });
    await scene("reminders", async () => {
      await click("Notifications");
      for (const n of [0, 1, 3]) {
        await page.getByRole("switch").nth(n).press("Space");
        await pause(680);
      }
      await see("Review your monthly spending limits.");
    });
    await scene("persistence", async () => {
      await page.reload();
      await see("₹50,000");
      await pause(1400);
      assert.equal(await page.getByText("₹7,000 left of ₹30,000").count(), 1);
      await page.screenshot({ path: dir + "/dashboard.png" });
    });
    console.log("Verified 13 scenes");
  } catch (e) {
    if (page) {
      console.log((await page.locator("body").innerText()).slice(0, 850));
      await page.screenshot({ path: dir + "/error.png" });
    }
    throw e;
  } finally {
    await browser?.close();
    await client.db().collection("users").deleteOne({ email });
    server.close();
    await client.close();
  }
}
record().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
