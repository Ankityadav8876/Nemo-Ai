const app = require("./app");
const { client, users } = require("./database");
async function start() {
  await client.connect();
  await users.createIndex({ email: 1 }, { unique: true });
  await users.createIndex({ token: 1 }, { sparse: true });
  return app.listen(
    process.env.PORT || 4000,
    process.env.HOST || "127.0.0.1",
    () => console.log("Nemo API ready"),
  );
}
if (require.main === module)
  start().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
module.exports = { start, client };
