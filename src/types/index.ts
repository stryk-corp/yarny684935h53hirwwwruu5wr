export type User = {
  id: string;
  name: string;
  avatarUrl: string;
  online?: boolean;
};

export type Message = {
  id: string;
  timestamp: number;
  senderId: string;
  sender?: User;
  type: 'text' | 'image' | 'video' | 'audio' | 'document';
  text?: string;
  file?: {
    url: string;
    name: string;
    size: number;
  };
  audioMeta?: {
    duration: number;
  }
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
