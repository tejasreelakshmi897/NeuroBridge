require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const connectDB = require("./config/db");

const aiRoutes = require("./routes/aiRoutes");
const barrierRoutes = require("./routes/barrierRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// MIDDLEWARE

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json({
  limit: "100kb"
}));

app.use(cookieParser());

// HOME ROUTE

app.get("/", (req, res) => {

  res.json({

    success: true,

    message: "NeuroBridge Backend is running",

    version: "1.0.0"

  });

});

// HEALTH CHECK

app.get("/api/health", (req, res) => {

  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({

    status: databaseConnected
      ? "healthy"
      : "unavailable",

    service: "NeuroBridge API",

    databaseConnected,

    aiConfigured:
      Boolean(process.env.GEMINI_API_KEY),

    authConfigured:
      Boolean(process.env.JWT_SECRET)

  });

});

// NEUROADAPT AI - STUDENT

app.use("/api/ai", aiRoutes);

// BARRIERLENS AI - TEACHER

app.use("/api/barrier", barrierRoutes);

// UNKNOWN ROUTES

app.use((req, res) => {

  res.status(404).json({

    success: false,

    message: "API route not found."

  });

});

// START SERVER

async function startServer() {

  try {

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    if (
      !process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 64
    ) {
      throw new Error(
        "A secure JWT_SECRET is required"
      );
    }

    await connectDB();

    app.listen(PORT, "127.0.0.1", () => {

      console.log(
        `NeuroBridge Backend running at http://localhost:${PORT}`
      );

      console.log(
        "AI configured:",
        Boolean(process.env.GEMINI_API_KEY)
      );

      console.log("NeuroAdapt AI ready");

      console.log("BarrierLens AI ready");

      console.log("Authentication configuration ready");

    });

  } catch (error) {

    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);

  }

}

startServer();