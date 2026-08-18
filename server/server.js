import dotenv from 'dotenv';
import http from 'http';

// Load environmental parameters (must be loaded first)
dotenv.config();

// Import DB connection
import connectDB from './config/db.js';

// Import Express app configuration
import app from './app.js';

// Import Socket.IO initialisation setup
import { initSocket } from './socket/socketServer.js';

const PORT = process.env.PORT || 5000;

// Initialize Database connection
connectDB();

// Create HTTP server wrapper around Express App
const server = http.createServer(app);

// Bind Socket.IO framework to HTTP Server
initSocket(server);

// Start listening for inbound connections
const runningServer = server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Server] Campus Mart backend running on port ${PORT}`);
  console.log(`[Server] Mode: ${process.env.NODE_ENV || 'development'}`);
});

// Handle unhandled Promise rejections globally
process.on('unhandledRejection', (err) => {
  console.error(`[Server Error] Unhandled Rejection: ${err.message}`);
  // Close server and exit process gracefully
  runningServer.close(() => process.exit(1));
});
