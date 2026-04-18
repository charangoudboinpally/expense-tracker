const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected...');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   → Data will not be saved. Start MongoDB or update MONGO_URI in .env');
    // Do NOT exit — keep the server alive for health checks
  }
};

module.exports = connectDB;
