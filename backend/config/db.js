const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI;
        if (!uri || uri.includes('admin:password@cluster0')) {
            console.log('⚠️  Notice: MONGO_URI is currently set to placeholder in backend/.env.');
            console.log('👉 Please paste your MongoDB Atlas URI into backend/.env to connect to your live database.');
            return;
        }
        const conn = await mongoose.connect(uri);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        console.error('👉 Check your MongoDB Atlas connection string, credentials, and Network Access (0.0.0.0/0).');
    }
};

module.exports = connectDB;
