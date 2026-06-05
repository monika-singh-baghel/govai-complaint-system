const mongoose = require("mongoose");
const { ServerApiVersion } = require("mongodb");

const fallbackUri = "mongodb://127.0.0.1:27017/govai_db";
const atlasOptions = {
  serverSelectionTimeoutMS: 5000,
  family: 4,
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
};

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI;

  if (!primaryUri) {
    console.warn("[database] MONGO_URI not set, defaulting to local instance");
    try {
      await mongoose.connect(fallbackUri);
      console.log("[database] connected to local MongoDB");
      return;
    } catch (error) {
      console.error("[database] fallback connection error", error.message);
      process.exit(1);
    }
  }

  try {
    await mongoose.connect(primaryUri, atlasOptions);
    console.log("[database] connected to MongoDB Atlas");
  } catch (error) {
    console.error("[database] primary connection error", error.message);
    if (primaryUri !== fallbackUri) {
      console.warn("[database] falling back to local MongoDB instance");
      try {
        await mongoose.connect(fallbackUri);
        console.log("[database] connected to local MongoDB");
      } catch (fallbackError) {
        console.error("[database] fallback connection error", fallbackError.message);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
