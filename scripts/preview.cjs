// Windows preview launcher. Keep the API attached to the VS Code terminal.
const fs = require("node:fs");
const path = require("node:path");
const net = require("node:net");
const { spawn, spawnSync } = require("node:child_process");
const { setTimeout: delay } = require("node:timers/promises");

process.chdir(path.resolve(__dirname, ".."));
if (fs.existsSync(".env")) process.loadEnvFile(".env");
const port = Number(process.env.PORT || 4000);
const url = "http://127.0.0.1:" + port;
const localUri = "mongodb://127.0.0.1:27028/nemo";

function isListening(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port });
    function done(result) {
      socket.destroy();
      resolve(result);
    }
    socket.once("connect", () => done(true));
    socket.once("error", () => done(false));
    socket.setTimeout(1200, () => done(false));
  });
}
function npm(args) {
  const result = spawnSync("npm", args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.status !== 0)
    throw new Error("npm " + args.join(" ") + " failed.");
}

async function ensureDatabase() {
  const uri = process.env.MONGODB_URI || localUri;
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost):27028\//.test(uri)) return;
  if (await isListening(27028)) return;
  if (!process.env.LOCALAPPDATA)
    throw Error("Start MongoDB on 27028 or configure MONGODB_URI.");
  const folder = path.join(process.env.LOCALAPPDATA, "NemoPrototype");
  fs.mkdirSync(folder, { recursive: true });
  const child = spawn(
    "mongod",
    [
      "--dbpath",
      folder,
      "--port",
      "27028",
      "--bind_ip",
      "127.0.0.1",
      "--logpath",
      path.join(folder, "mongo.log"),
      "--logappend",
    ],
    { windowsHide: true, stdio: "ignore", detached: true },
  );
  let failed = false;
  child.once("error", () => {
    failed = true;
  });
  child.unref();
  for (let attempt = 0; attempt < 60; attempt++) {
    if (await isListening(27028)) return;
    if (failed || child.exitCode !== null) break;
    await delay(500);
  }
  throw Error(
    "Could not start mongod. Check PATH and " + path.join(folder, "mongo.log"),
  );
}

async function main() {
  if (!fs.existsSync("node_modules/express")) npm(["ci"]);
  if (!fs.existsSync("dist/index.html")) npm(["run", "build"]);
  if (await isListening(port)) {
    const response = await fetch(url + "/health", {
      signal: AbortSignal.timeout(3000),
    });
    const health = await response.json().catch(() => ({}));
    if (health.service !== "nemo") {
      throw Error(
        "Port " +
          port +
          " is occupied. Stop the old server or change PORT in .env.",
      );
    }
    console.log("Nemo is already running at " + url);
    return;
  }
  await ensureDatabase();
  const { start } = require("../server");
  const server = await start();
  server.on("error", (error) => {
    console.error(error.message);
    process.exit(1);
  });
  server.on("listening", () =>
    console.log("Open " + url + "  |  Ctrl+C stops this API."),
  );
}
main().catch((error) => {
  console.error(
    error.name.startsWith("Mongo")
      ? "MongoDB connection failed. Check the database user, URI and Atlas IP access list."
      : error.message,
  );
  process.exit(1);
});
