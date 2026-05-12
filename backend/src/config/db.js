const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.warn('⚠️  WARNING: Running without database. Features will be limited.');
    // Don't exit process - allow app to run in demo mode
    return null;
  }
};

module.exports = connectDB;
