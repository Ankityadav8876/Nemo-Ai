const { MongoClient } = require("mongodb");
const client = new MongoClient(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27028/nemo",
);
const users = client.db().collection("users");
module.exports = { client, users };
