import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { getSocket, disconnectSocket } from './lib/socket';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import type { User } from './types';

function AuthedApp() {
  const { user, token } = useAuth();
  const [onlineIds, setOnlineIds] = useState<string[]>([]);
  const [peer, setPeer] = useState<User | null>(null);
  const [typingPeerId, setTypingPeerId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !token) return;
    const socket = getSocket(token);
    socket.emit('join-user', user._id);

    socket.on('online-users', setOnlineIds);
    socket.on('user-typing', ({ userId }) => setTypingPeerId(userId));
    socket.on('user-stop-typing', ({ userId }) =>
      setTypingPeerId((cur) => (cur === userId ? null : cur))
    );

    return () => {
      socket.off('online-users');
      socket.off('user-typing');
      socket.off('user-stop-typing');
    };
  }, [user, token]);

  if (!user || !token) return <Login />;

  const socket = getSocket(token);

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <div className={`${peer ? 'hidden sm:flex' : 'flex'} sm:flex`}>
        <Sidebar onlineIds={onlineIds} selectedPeer={peer} onSelectPeer={setPeer} />
      </div>

      {peer ? (
        <ChatWindow
          socket={socket}
          currentUser={user}
          peer={peer}
          isPeerTyping={typingPeerId === peer._id}
          isPeerOnline={onlineIds.includes(peer._id)}
        />
      ) : (
        <div className="hidden sm:flex flex-1 items-center justify-center bg-neutral-50 dark:bg-neutral-950">
          <p className="text-neutral-400 text-sm">Select a conversation to start chatting</p>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthedApp />
    </AuthProvider>
  );
}

// Ensure socket is cleaned up on full page unload
window.addEventListener('beforeunload', disconnectSocket);
