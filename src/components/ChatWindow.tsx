import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import EmojiPicker from 'emoji-picker-react';
import { api } from '../lib/api';
import type { ClientToServerEvents, ServerToClientEvents, Message, User } from '../types';

interface Props {
  socket: Socket<ServerToClientEvents, ClientToServerEvents>;
  currentUser: User;
  peer: User;
  isPeerTyping: boolean;
  isPeerOnline: boolean;
}

export default function ChatWindow({ socket, currentUser, peer, isPeerTyping, isPeerOnline }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [uploading, setUploading] = useState(false);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get<Message[]>(`/messages/${peer._id}`).then((res) => setMessages(res.data));
  }, [peer._id]);

  useEffect(() => {
    const onReceive = (msg: Message) => {
      const belongsToThread =
        (msg.sender === peer._id && msg.receiver === currentUser._id) ||
        (msg.sender === currentUser._id && msg.receiver === peer._id);
      if (belongsToThread) setMessages((prev) => [...prev, msg]);
    };
    socket.on('receive-message', onReceive);
    return () => {
      socket.off('receive-message', onReceive);
    };
  }, [socket, peer._id, currentUser._id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleTyping = (val: string) => {
    setText(val);
    socket.emit('typing', { to: peer._id, userId: currentUser._id, username: currentUser.username });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(
      () => socket.emit('stop-typing', { to: peer._id, userId: currentUser._id }),
      1200
    );
  };

  const sendMessage = (imageUrl?: string) => {
    if (!text.trim() && !imageUrl) return;
    socket.emit('send-message', {
      sender: currentUser._id,
      receiver: peer._id,
      text: text.trim() || undefined,
      imageUrl,
    });
    setText('');
    setShowEmoji(false);
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append('image', file);
      const { data } = await api.post<{ imageUrl: string }>('/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      sendMessage(data.imageUrl);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col bg-white dark:bg-neutral-900">
      <header className="flex items-center gap-3 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
        <span
          className={`h-2.5 w-2.5 rounded-full ${isPeerOnline ? 'bg-green-500' : 'bg-neutral-400'}`}
        />
        <h2 className="font-semibold text-neutral-900 dark:text-neutral-100">{peer.username}</h2>
        {isPeerTyping && (
          <span className="text-sm text-neutral-500 animate-pulse">typing...</span>
        )}
      </header>

      <main ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {messages.map((m) => {
          const mine = m.sender === currentUser._id;
          return (
            <div
              key={m._id}
              className={`max-w-[80%] sm:max-w-[65%] rounded-2xl px-3 py-2 text-sm break-words ${
                mine
                  ? 'ml-auto bg-blue-600 text-white rounded-br-sm'
                  : 'mr-auto bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded-bl-sm'
              }`}
            >
              {m.imageUrl && (
                <img src={m.imageUrl} alt="attachment" className="rounded-lg mb-1 max-w-full" />
              )}
              {m.text && <p>{m.text}</p>}
            </div>
          );
        })}
        {messages.length === 0 && (
          <p className="text-center text-sm text-neutral-500 mt-8">Say hello to {peer.username} 👋</p>
        )}
      </main>

      <footer className="relative flex items-center gap-2 px-3 py-3 border-t border-neutral-200 dark:border-neutral-800">
        {showEmoji && (
          <div className="absolute bottom-16 left-2 z-10">
            <EmojiPicker onEmojiClick={(e) => setText((t) => t + e.emoji)} />
          </div>
        )}

        <button
          onClick={() => setShowEmoji((s) => !s)}
          type="button"
          aria-label="Toggle emoji picker"
          className="text-xl px-1 shrink-0"
        >
          😊
        </button>

        <label
          className="cursor-pointer text-xl px-1 shrink-0"
          aria-label="Upload image"
        >
          {uploading ? '⏳' : '📎'}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
          />
        </label>

        <input
          value={text}
          onChange={(e) => handleTyping(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Message..."
          className="flex-1 min-w-0 rounded-full bg-neutral-100 dark:bg-neutral-800 px-4 py-2 text-sm text-neutral-900 dark:text-neutral-100 outline-none"
        />

        <button
          onClick={() => sendMessage()}
          disabled={!text.trim()}
          className="rounded-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm disabled:opacity-40 shrink-0"
        >
          Send
        </button>
      </footer>
    </div>
  );
}
