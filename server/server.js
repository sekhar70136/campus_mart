import 'dotenv/config';
import http from 'node:http';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import app from './app.js';
import { initSocket } from './socket/socketServer.js';

const port = Number(process.env.PORT || 5000);
if (!process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET.length < 32)) {
  throw new Error('Set JWT_SECRET to a long random value (32+ characters in production)');
}
if (process.env.NODE_ENV === 'production' && !process.env.CLIENT_URL && !process.env.CLIENT_URLS) {
  throw new Error('Set CLIENT_URL to the public HTTPS origin');
}

try {
  await connectDB();
} catch (error) {
  console.error('Database startup failed. Check MONGO_URI, permissions and network.', error.name);
  process.exit(1);
}

const server = http.createServer(app);
const io = initSocket(server);
server.listen(port, () => console.log('Campus Mart listening on port', port));

async function shutdown() {
  await io.close();
  await mongoose.disconnect();
}
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
