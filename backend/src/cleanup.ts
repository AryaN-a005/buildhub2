import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/buildhub';

async function cleanup() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected successfully.');

    const collections = await mongoose.connection.db?.collections();
    if (collections) {
      for (const collection of collections) {
        console.log(`Clearing collection: ${collection.collectionName}`);
        await collection.deleteMany({});
      }
    }

    console.log('Database cleanup completed successfully.');
  } catch (error) {
    console.error('Database cleanup failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
    process.exit(0);
  }
}

cleanup();
