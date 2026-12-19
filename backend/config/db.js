const mongoose = require("mongoose");
const dns = require("node:dns");

// Use Google public DNS
dns.setServers(["8.8.8.8", "8.8.4.4"]);

async function connectDB() {
  try {

    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "neurobridge",
      serverSelectionTimeoutMS: 15000
    });

    console.log("MongoDB connected successfully");
    console.log("Database:", mongoose.connection.name);

  } catch (error) {

    console.error(
      "MongoDB connection failed:",
      error.message.replace(
        /mongodb(?:\+srv)?:\/\/[^\s]+/gi,
        "[connection string hidden]"
      )
    );

    process.exit(1);
  }
}

module.exports = connectDB;