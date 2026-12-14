export function canNotify(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!canNotify()) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try {
    const res = await Notification.requestPermission();
    return res === 'granted';
  } catch {
    return false;
  }
}

export function sendGentleNotification(
  enabled: boolean,
  title: string,
  body: string
): void {
  if (!enabled || !canNotify()) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(title, {
      body,
      icon: './icons/icon-192.svg',
      silent: false,
    });
  } catch {
    // Ignore if blocked by browser policy
  }
}
