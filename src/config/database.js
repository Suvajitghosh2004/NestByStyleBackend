const mongoose = require("mongoose");
const logger = require("./logger");

const connectDB = async () => {
  const options = {
    maxPoolSize: 10,        // Handle 5000 concurrent users
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    family: 4,
  };

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, options);
    logger.info(`MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected. Attempting to reconnect...");
    });

    mongoose.connection.on("reconnected", () => {
      logger.info("MongoDB reconnected.");
    });

    mongoose.connection.on("error", (err) => {
      logger.error("MongoDB connection error:", err);
    });
  } catch (err) {
    logger.error("MongoDB initial connection failed:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
