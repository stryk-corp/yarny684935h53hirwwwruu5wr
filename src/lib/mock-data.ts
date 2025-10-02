import type { User, Chat, Message } from '@/types';

export const mockUsers: User[] = [
  { id: 'user1', name: 'Alice', avatarUrl: 'https://picsum.photos/seed/user1/100/100', online: true },
  { id: 'user2', name: 'Bob', avatarUrl: 'https://picsum.photos/seed/user2/100/100', online: false },
  { id: 'user3', name: 'Charlie', avatarUrl: 'https://picsum.photos/seed/user3/100/100', online: true },
  { id: 'user4', name: 'David', avatarUrl: 'https://picsum.photos/seed/user4/100/100', online: false },
];

export const mockMessages: Record<string, Message[]> = {
  chat1: [
    { id: 'msg1', text: 'Hey, how are you?', timestamp: Date.now() - 100000, senderId: 'user1' },
    { id: 'msg2', text: "I'm good, thanks! How about you?", timestamp: Date.now() - 90000, senderId: 'guest' },
    { id: 'msg3', text: 'Doing great! Working on a new project.', timestamp: Date.now() - 80000, senderId: 'user1' },
    { id: 'msg4', text: 'Sounds exciting!', timestamp: Date.now() - 70000, senderId: 'guest' },
  ],
  chat2: [
    { id: 'msg5', text: 'Anyone up for a game tonight?', timestamp: Date.now() - 200000, senderId: 'user2' },
    { id: 'msg6', text: 'I am!', timestamp: Date.now() - 190000, senderId: 'user3' },
    { id: 'msg7', text: 'Count me in too!', timestamp: Date.now() - 180000, senderId: 'guest' },
    { id: 'msg8', text: 'Awesome, see you at 8!', timestamp: Date.now() - 170000, senderId: 'user2' },
  ],
  chat3: [
    { id: 'msg9', text: 'Can you review my PR?', timestamp: Date.now() - 50000, senderId: 'user3' },
    { id: 'msg10', text: 'Sure, will take a look now.', timestamp: Date.now() - 40000, senderId: 'guest' },
  ],
  chat4: [
    { id: 'msg11', text: 'Lunch tomorrow?', timestamp: Date.now() - 300000, senderId: 'user4' },
  ]
};

export const mockChats: Chat[] = [
  { 
    id: 'chat1', 
    type: 'private', 
    name: 'Alice', 
    participants: [mockUsers[0]], 
    messages: mockMessages['chat1'],
    avatarUrl: 'https://picsum.photos/seed/user1/100/100',
    unreadCount: 2,
  },
  { 
    id: 'chat2', 
    type: 'group', 
    name: 'Gaming Group', 
    participants: [mockUsers[1], mockUsers[2]], 
    messages: mockMessages['chat2'],
    avatarUrl: 'https://picsum.photos/seed/group1/100/100',
    unreadCount: 1,
  },
  { 
    id: 'chat3', 
    type: 'private', 
    name: 'Charlie', 
    participants: [mockUsers[2]], 
    messages: mockMessages['chat3'],
    avatarUrl: 'https://picsum.photos/seed/user3/100/100',
    unreadCount: 0,
  },
  { 
    id: 'chat4', 
    type: 'private', 
    name: 'David', 
    participants: [mockUsers[3]], 
    messages: mockMessages['chat4'],
    avatarUrl: 'https://picsum.photos/seed/user4/100/100',
    unreadCount: 0,
  },
];
