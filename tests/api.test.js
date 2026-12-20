const test = require("node:test");
const assert = require("node:assert/strict");
const { dateKey } = require("../shared/finance");
const { createDemoWorkspace } = require("../src/data/demoWorkspace");
test("MongoDB, access, sessions, PDF and chat", async (t) => {
  process.env.PORT = "0";
  delete process.env.AI_KEY;
  const { start, client } = require("../server");
  const server = await start();
  if (!server.listening) await require("node:events").once(server, "listening");
  const email = crypto.randomUUID() + "@example.test",
    password = crypto.randomUUID();
  t.after(async () => {
    await client.db().collection("users").deleteOne({ email });
    server.close();
    await client.close();
  });
  let token = "";
  async function api(path, method = "GET", body, status = 200) {
    const pdf = Buffer.isBuffer(body);
    const r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method,
        headers: {
          Authorization: token,
          "Content-Type": pdf ? "application/pdf" : "application/json",
        },
        body: pdf ? body : JSON.stringify(body),
      },
    );
    const json = await r.json();
    assert.equal(r.status, status, JSON.stringify(json).slice(0, 120));
    return json;
  }
  const health = await fetch(
    "http://127.0.0.1:" + server.address().port + "/health",
  );
  assert.deepEqual(await health.json(), { service: "nemo", status: "ok" });
  await api("me", "GET", undefined, 401);
  token = (await api("signup", "POST", { email, password })).token;
  const data = createDemoWorkspace();
  await api(
    "me",
    "PUT",
    {
      data: {
        ...data,
        entries: [
          { name: "Bad date", date: "tomorrow", category: "Other", amount: 1 },
        ],
      },
      revision: 0,
    },
    400,
  );
  await api("me", "PUT", { data, revision: 0 });
  await api("me", "PUT", { data, revision: 0 }, 409);
  const Doc = require("pdfkit"),
    doc = new Doc(),
    chunks = [];
  doc.on("data", (c) => chunks.push(c));
  doc.text("03/01/2026 Netflix 649.00 DR").end();
  await new Promise((resolve) => doc.on("end", resolve));
  const result = await api("statement", "POST", Buffer.concat(chunks));
  assert.equal(result.entries[0].amount, 649);
  assert.ok(result.preview);
  await api("logout", "POST");
  await api("me", "GET", undefined, 401);
  token = (await api("login", "POST", { email, password })).token;
  assert.deepEqual((await api("me")).data, data);
  const chat = await api("chat", "POST", {
    month: dateKey().slice(0, 7),
    messages: [{ text: "subscriptions?" }],
  });
  assert.match(chat.answer, /649/);
  await api("me", "DELETE");
  await api("me", "GET", undefined, 401);
});
