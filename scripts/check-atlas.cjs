const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { parseEnv } = require("node:util");
const { MongoClient } = require("mongodb");

async function checkAtlas() {
  // Use the saved project file even if the terminal has an older URI.
  const file = readFileSync(join(__dirname, "..", ".env"), "utf8");
  const { MONGODB_URI } = parseEnv(file);
  const uri = new URL(MONGODB_URI);
  if (uri.protocol !== "mongodb+srv:" || !uri.hostname.endsWith(".mongodb.net")) {
    return "Use the Atlas SRV connection string from Connect > Drivers.";
  }
  for (const field of ["username", "password"]) {
    if (!uri[field] || /[<>]/.test(decodeURIComponent(uri[field]))) {
      return `Replace the ${field} placeholder in .env with the Atlas database ${field}, removing both angle brackets.`;
    }
  }

  const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  try {
    await client.connect();
    await client.db().command({ ping: 1 });
    console.log("Atlas login and ping succeeded. No application records were accessed.");
    if (uri.pathname.length < 2) console.log("No database specified. Add /nemo before ? to select Nemo's database.");
  } catch (error) {
    if ([18, 8000].includes(error.code) && /auth/i.test(error.message)) {
      return "Atlas rejected the login. Check the database user, password, cluster and authSource.";
    }
    return "Atlas ping failed. Check the cluster address, DNS and Atlas network access for this computer.";
  } finally {
    await client.close();
  }
}

// Driver errors can contain connection details. Print only our own messages.
checkAtlas()
  .catch(() => "Check that the project .env contains a valid MONGODB_URI.")
  .then((problem) => {
    if (problem) {
      console.error(problem);
      process.exitCode = 1;
    }
  });
