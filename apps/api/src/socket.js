import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { Message, Conversation, Booking } from './models/index.js';

let ioInstance = null;

export function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PATCH', 'PUT'],
      credentials: true,
    },
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      // Allow unauthenticated connection for public broadcast rooms if needed
      return next();
    }

    try {
      const secret = process.env.JWT_SECRET || 'worknest_super_secret_jwt_key_2026';
      const decoded = jwt.verify(token, secret);
      socket.userId = decoded.id || decoded._id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Join booking room for live chat & status updates
    socket.on('booking:join', ({ bookingId }) => {
      if (bookingId) {
        socket.join(`booking:${bookingId}`);
      }
    });

    socket.on('booking:leave', ({ bookingId }) => {
      if (bookingId) {
        socket.leave(`booking:${bookingId}`);
      }
    });

    // Real-time chat message handler
    socket.on('chat:send', async ({ bookingId, text }, callback) => {
      try {
        if (!socket.userId || !bookingId || !text) {
          if (callback) callback({ ok: false, error: 'Invalid parameters' });
          return;
        }

        const booking = await Booking.findById(bookingId);
        if (!booking) {
          if (callback) callback({ ok: false, error: 'Booking not found' });
          return;
        }

        let conv = await Conversation.findOne({ bookingId });
        if (!conv) {
          conv = await Conversation.create({
            bookingId,
            participants: [booking.posterId, booking.workerId],
          });
        }

        const msg = await Message.create({
          conversationId: conv._id,
          senderId: socket.userId,
          text: text.trim(),
        });

        await Conversation.findByIdAndUpdate(conv._id, { lastMessageAt: new Date() });

        const populated = await Message.findById(msg._id).populate('senderId', 'name avatarUrl role');

        // Broadcast to booking room
        io.to(`booking:${bookingId}`).emit('chat:message', {
          bookingId,
          message: populated,
        });

        if (callback) callback({ ok: true, message: populated });
      } catch (err) {
        console.error('Socket chat send error:', err);
        if (callback) callback({ ok: false, error: err.message });
      }
    });

    socket.on('disconnect', () => {
      // Clean cleanup
    });
  });

  ioInstance = io;
  return io;
}

export function getIO() {
  return ioInstance;
}

export function emitToUser(userId, event, data) {
  if (ioInstance && userId) {
    ioInstance.to(`user:${userId}`).emit(event, data);
  }
}

export function emitToBooking(bookingId, event, data) {
  if (ioInstance && bookingId) {
    ioInstance.to(`booking:${bookingId}`).emit(event, data);
  }
}

export function emitGlobal(event, data) {
  if (ioInstance) {
    ioInstance.emit(event, data);
  }
}
