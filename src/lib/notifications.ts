import { DAILY_REMINDERS } from './constants';
import { getTodayDateKey } from './types';

export interface NotificationPrefs {
  enabled: boolean;
  frequency: '1x' | '3x';
  dailyTime: string; // HH:MM
  notifyPartnerNotes: boolean;
  notifyPartnerJournal: boolean;
  notifyPartnerPause: boolean;
}

const PREFS_KEY = 'entre_dos_notification_prefs_v1';
const SENT_SLOTS_KEY = 'entre_dos_sent_reminder_slots_v1';

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  enabled: false,
  frequency: '3x',
  dailyTime: '09:00',
  notifyPartnerNotes: true,
  notifyPartnerJournal: true,
  notifyPartnerPause: true,
};

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export function loadNotificationPrefs(): NotificationPrefs {
  if (typeof window === 'undefined') return DEFAULT_NOTIFICATION_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_NOTIFICATION_PREFS;
    const parsed = JSON.parse(raw) as Partial<NotificationPrefs>;
    return {
      enabled: Boolean(parsed.enabled),
      frequency: parsed.frequency === '1x' ? '1x' : '3x',
      dailyTime:
        typeof parsed.dailyTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.dailyTime)
          ? parsed.dailyTime
          : '09:00',
      notifyPartnerNotes: parsed.notifyPartnerNotes !== false,
      notifyPartnerJournal: parsed.notifyPartnerJournal !== false,
      notifyPartnerPause: parsed.notifyPartnerPause !== false,
    };
  } catch {
    return DEFAULT_NOTIFICATION_PREFS;
  }
}

export function saveNotificationPrefs(prefs: NotificationPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!isNotificationSupported()) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function showSystemNotification(params: {
  title: string;
  body: string;
  tag?: string;
}): Promise<boolean> {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return false;
  }

  const options: NotificationOptions = {
    body: params.body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: params.tag || 'entre-dos-general',
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(params.title, options);
        return true;
      }
    }
    new Notification(params.title, options);
    return true;
  } catch {
    try {
      new Notification(params.title, options);
      return true;
    } catch {
      return false;
    }
  }
}

export function getReminderScheduleSlots(prefs: NotificationPrefs): string[] {
  if (prefs.frequency === '1x') return [prefs.dailyTime];
  const base = new Set([prefs.dailyTime, '15:00', '20:30']);
  return Array.from(base).sort();
}

function getSentSlots(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(SENT_SLOTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

function markSlotSent(slotKey: string): void {
  try {
    const today = getTodayDateKey();
    const prev = getSentSlots();
    const cleaned: Record<string, boolean> = {};
    for (const key of Object.keys(prev)) {
      if (key.startsWith(today)) cleaned[key] = true;
    }
    cleaned[slotKey] = true;
    window.localStorage.setItem(SENT_SLOTS_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore storage errors
  }
}

function minutesSinceMidnight(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export async function checkAndSendScheduledReminder(
  prefs: NotificationPrefs
): Promise<{ sent: boolean; message?: string }> {
  if (!prefs.enabled) return { sent: false };
  if (getNotificationPermission() !== 'granted') return { sent: false };

  const now = new Date();
  const todayKey = getTodayDateKey();
  const currentMin = now.getHours() * 60 + now.getMinutes();
  const slots = getReminderScheduleSlots(prefs);
  const sentSlots = getSentSlots();

  for (let idx = 0; idx < slots.length; idx++) {
    const slot = slots[idx];
    const slotMin = minutesSinceMidnight(slot);
    const slotKey = `${todayKey}_${slot}`;
    if (sentSlots[slotKey]) continue;

    // Trigger if within 90 minutes after scheduled time
    const delta = currentMin - slotMin;
    if (delta >= 0 && delta <= 90) {
      const reminderIdx = (now.getDate() * 3 + idx) % DAILY_REMINDERS.length;
      const reminder = DAILY_REMINDERS[reminderIdx];
      markSlotSent(slotKey);
      const ok = await showSystemNotification({
        title: `Entre Dos · ${reminder.theme}`,
        body: reminder.text,
        tag: `reminder-${slotKey}`,
      });
      if (ok) {
        return { sent: true, message: reminder.text };
      }
      return { sent: false };
    }
  }

  return { sent: false };
}
