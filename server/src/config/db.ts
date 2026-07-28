import mongoose from 'mongoose';
import env from './env.js';

 const connectDB = async (): Promise<void> => {
  try {
    if(!env.DB_URL){
        throw new Error("DB Url is required")
    }
    const conn = await mongoose.connect(env.DB_URL!);
    console.log(`🍃 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to database: ${error}`);
    process.exit(1);
  }
};

export default connectDB;