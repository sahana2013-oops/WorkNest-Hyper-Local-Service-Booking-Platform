import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, Clock, ShieldCheck, X } from 'lucide-react';
import { api } from '../api.js';
import { getSocket } from '../socket.js';
import { useAuth } from '../auth.jsx';
import { Button, Drawer } from './ui';

export default function BookingChat({ bookingId, partnerName, open, onClose }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load existing messages
  useEffect(() => {
    if (open && bookingId) {
      setLoading(true);
      api(`/chat/booking/${bookingId}`)
        .then((d) => {
          setMessages(d.messages || []);
          setLoading(false);
          setTimeout(scrollToBottom, 100);
        })
        .catch(() => setLoading(false));

      // Socket join
      const socket = getSocket();
      socket.emit('booking:join', { bookingId });

      const handleIncomingMessage = (payload) => {
        if (payload.bookingId === bookingId) {
          setMessages((prev) => {
            // Avoid duplicate messages
            if (prev.some((m) => m._id === payload.message._id)) return prev;
            return [...prev, payload.message];
          });
          setTimeout(scrollToBottom, 80);
        }
      };

      socket.on('chat:message', handleIncomingMessage);

      return () => {
        socket.emit('booking:leave', { bookingId });
        socket.off('chat:message', handleIncomingMessage);
      };
    }
  }, [open, bookingId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;

    const trimmed = text.trim();
    setText('');
    setSending(true);

    try {
      // Send via socket first for zero-latency, fallback to REST
      const socket = getSocket();
      if (socket.connected) {
        socket.emit('chat:send', { bookingId, text: trimmed }, (res) => {
          if (!res?.ok) {
            // If socket callback failed, send via REST
            api(`/chat/booking/${bookingId}`, { method: 'POST', body: { text: trimmed } })
              .then((d) => {
                setMessages((prev) => [...prev, d.message]);
                setTimeout(scrollToBottom, 80);
              })
              .catch(console.error);
          }
          setSending(false);
        });
      } else {
        const d = await api(`/chat/booking/${bookingId}`, {
          method: 'POST',
          body: { text: trimmed },
        });
        setMessages((prev) => [...prev, d.message]);
        setSending(false);
        setTimeout(scrollToBottom, 80);
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setSending(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-gold" />
          <span>Chat with {partnerName || 'Task Partner'}</span>
        </div>
      }
      description="Direct messaging for job coordination, location guidance, and updates."
    >
      <div className="flex flex-col h-[75vh]">
        {/* Security / Privacy Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-[11px] text-emerald-900 flex items-center gap-2 mb-4">
          <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>
            Protected conversation. Discuss location details, tool requirements, and arrival timings safely.
          </span>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {loading ? (
            <div className="flex items-center justify-center h-32 text-xs text-grey">
              <div className="w-5 h-5 border-2 border-forest border-t-transparent rounded-full animate-spin mr-2" />
              Loading conversation...
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center text-grey text-xs">
              <span className="text-3xl mb-2">👋</span>
              <p className="font-bold text-forest">No messages yet</p>
              <p className="mt-1 max-w-xs">
                Say hello to coordinate arrival, tool requirements, or parking instructions!
              </p>
            </div>
          ) : (
            messages.map((m) => {
              const isMe = String(m.senderId?._id || m.senderId) === String(user?.id);

              return (
                <div
                  key={m._id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-1.5 mb-1 text-[10px] text-grey">
                    <span className="font-bold text-forest">
                      {isMe ? 'You' : m.senderId?.name || partnerName}
                    </span>
                    <span>•</span>
                    <span>
                      {new Date(m.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs font-medium leading-relaxed shadow-xs ${
                      isMe
                        ? 'bg-forest text-white rounded-tr-none'
                        : 'bg-cream text-forest border border-forest/10 rounded-tl-none'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSend} className="pt-3 border-t border-forest/10 mt-3 flex gap-2">
          <input
            type="text"
            className="flex-1 bg-cream border border-forest/15 rounded-xl px-4 py-2.5 text-xs font-semibold text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest"
            placeholder="Type a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!text.trim() || sending}
            className="bg-gold text-forest hover:bg-gold/90 font-black px-4"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </Drawer>
  );
}
