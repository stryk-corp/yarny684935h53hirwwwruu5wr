import { useState, useEffect } from 'react';

const generateGuestId = () => `guest_${Math.random().toString(36).substring(2, 9)}`;

export function useGuestId() {
  const [guestId, setGuestId] = useState<string | null>(null);

  useEffect(() => {
    let storedId = localStorage.getItem('guestId');
    if (!storedId) {
      storedId = generateGuestId();
      localStorage.setItem('guestId', storedId);
    }
    setGuestId(storedId);
  }, []);

  return guestId;
}
