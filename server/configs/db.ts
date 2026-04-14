import mongoose from 'mongoose';

const connectDb = async () => {
  try {
    mongoose.connection.on('connected', () => {
        console.log('MongoDB connection established');
        });
    await mongoose.connect(process.env.MONGODB_URI as string); 

  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
  }
  };

export default connectDb;