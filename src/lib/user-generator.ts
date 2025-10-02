import type { User } from '@/types';

const firstNames = ['Aiden', 'Bella', 'Caleb', 'Daisy', 'Ethan', 'Fiona', 'Gavin', 'Hailey', 'Ian', 'Jasmine', 'Kyle', 'Lily', 'Mason', 'Nora', 'Owen', 'Paige', 'Quinn', 'Riley', 'Sophia', 'Tyler', 'Uma', 'Vincent', 'Willa', 'Xander', 'Yara', 'Zane'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

const generateGuestId = () => `guest_${Math.random().toString(36).substring(2, 9)}`;

export function generateUsers(count: number): User[] {
    const users: User[] = [];
    const usedNames = new Set<string>();

    while (users.length < count) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const name = `${firstName} ${lastName}`;

        if (!usedNames.has(name)) {
            usedNames.add(name);
            users.push({
                id: generateGuestId(),
                name,
                avatarUrl: `https://picsum.photos/seed/${name.replace(' ', '')}/100/100`,
                online: Math.random() > 0.3, // 70% chance of being online
            });
        }
    }
    return users;
}
