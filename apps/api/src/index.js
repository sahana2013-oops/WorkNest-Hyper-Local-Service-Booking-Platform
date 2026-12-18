import 'dotenv/config';
import http from 'http';
import app from './app.js';
import connect from './config/db.js';
import { initSocket } from './socket.js';

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/worknest';

connect(MONGO_URI)
  .then(() => {
    const server = http.createServer(app);
    initSocket(server);

    server.listen(PORT, () => {
      console.log(`WorkNest API & Real-Time Socket listening on port ${PORT}`);
    });
  })
  .catch((e) => {
    console.error('DB connection failed:', e.message);
    process.exit(1);
  });
