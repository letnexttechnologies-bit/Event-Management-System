import mongoose from "mongoose";

const db = async () => {
  try {
    console.log("Connecting to MongoDB...");
    console.log("Using URI:", process.env.MONGO_URI);

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  }
};

export default db;
