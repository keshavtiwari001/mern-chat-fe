export interface User {
  _id: string;
  username: string;
  avatarUrl?: string;
  isOnline: boolean;
  lastSeen?: string;
}

export interface Message {
  _id: string;
  sender: string;
  receiver: string;
  text?: string;
  imageUrl?: string;
  createdAt: string;
}

export interface ServerToClientEvents {
  'receive-message': (msg: Message) => void;
  'user-typing': (payload: { userId: string; username: string }) => void;
  'user-stop-typing': (payload: { userId: string }) => void;
  'online-users': (userIds: string[]) => void;
}

export interface ClientToServerEvents {
  'join-user': (userId: string) => void;
  typing: (payload: { to: string; userId: string; username: string }) => void;
  'stop-typing': (payload: { to: string; userId: string }) => void;
  'send-message': (msg: { sender: string; receiver: string; text?: string; imageUrl?: string }) => void;
}
