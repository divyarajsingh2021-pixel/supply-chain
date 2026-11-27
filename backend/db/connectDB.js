const mongoose = require("mongoose");

let memoryServer = null;

async function initDB() {
  const configuredUrl = process.env.mongooseUrl;
  if (configuredUrl && configuredUrl !== "memory") {
    await mongoose.connect(configuredUrl);
    console.log("mongoose connected successfully");
    return;
  }

  const { MongoMemoryServer } = require("mongodb-memory-server");
  memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  console.log("In-memory MongoDB connected successfully");
}

const dbReady = initDB().catch((err) => {
  console.error("Failed to connect to MongoDB:", err);
  process.exit(1);
});

module.exports = { mongoose, dbReady };
