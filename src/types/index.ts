export type User = {
  id: string;
  name: string;
  avatarUrl: string;
  online?: boolean;
};

export type Message = {
  id: string;
  text: string;
  timestamp: number;
  senderId: string;
  sender?: User;
};

export type Chat = {
  id: string;
  type: 'private' | 'group';
  name: string;
  participants: User[];
  messages: Message[];
  avatarUrl?: string;
  unreadCount?: number;
};
