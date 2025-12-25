import mongoose from 'mongoose'

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/?directConnection=true'
    
    await mongoose.connect(mongoUri)
    
    console.log('✓ MongoDB connected')
    
    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected')
    })
    
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err)
    })
  } catch (error) {
    console.error('MongoDB connection failed:', error)
    process.exit(1)
  }
}

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect()
    console.log('✓ MongoDB disconnected')
  } catch (error) {
    console.error('MongoDB disconnection failed:', error)
  }
}
