import dotenv from 'dotenv'
import http from 'http'
import { Server } from 'socket.io'
import app from './app'
import { connectDB } from './config/database'
import { setupChatSocket } from './sockets/chatSocket'

dotenv.config()

const PORT = process.env.PORT || 5000
const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
})

setupChatSocket(io)

const startServer = async () => {
  try {
    await connectDB()

    server.listen(PORT, () => {
      console.log(`✓ Server running on port ${PORT}`)
      console.log(`✓ WebSocket server ready`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

process.on('SIGINT', async () => {
  console.log('\nShutting down server...')
  server.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})

process.on('SIGTERM', async () => {
  console.log('\nSIGTERM received. Shutting down server...')
  server.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})

startServer()
