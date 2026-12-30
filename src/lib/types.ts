import type { Timestamp } from 'firebase/firestore';

export type AppView = 'hoy' | 'diario' | 'pausa' | 'mensajes' | 'acuerdos';

export type MoodType =
  | 'tranquilo'
  | 'feliz'
  | 'cansado'
  | 'estresado'
  | 'sensible'
  | 'molesto';

export type PartnerAckType = '' | 'abrazos' | 'te_escucho' | 'gracias' | 'aqui_estoy';

export type CalmCategory = 'paciencia' | 'calma' | 'gratitud' | 'disculpa' | 'carino';

export type PauseStatus = 'activa' | 'resuelta' | 'cancelada';

export type AgreementCategory = 'discusion' | 'comunicacion' | 'tiempos' | 'cuidado';

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email: string;
  coupleId: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface CoupleSpace {
  inviteCode: string;
  name: string;
  ownerId: string;
  member1Id: string;
  member1Name: string;
  member2Id: string;
  member2Name: string;
  memberIds: string[];
  anniversaryDate: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface JournalEntry {
  id: string;
  authorId: string;
  authorName: string;
  dateKey: string;
  mood: MoodType;
  energy: number;
  patienceLevel: number;
  needToday: string;
  note: string;
  gratitude: string;
  partnerAck: PartnerAckType;
  partnerAckBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface CalmNote {
  id: string;
  senderId: string;
  senderName: string;
  category: CalmCategory;
  message: string;
  isRead: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PauseSession {
  id: string;
  requestedBy: string;
  requestedByName: string;
  reason: string;
  durationMinutes: number;
  endsAtMs: number;
  status: PauseStatus;
  resolutionNote: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PeaceAgreement {
  id: string;
  createdBy: string;
  title: string;
  detail: string;
  category: AgreementCategory;
  acceptedByIds: string[];
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

// Validation limits synchronized verbatim with firebase-blueprint.json & firestore.rules
export const LIMITS = {
  DISPLAY_NAME_MAX: 60,
  COUPLE_NAME_MAX: 60,
  NEED_TODAY_MAX: 200,
  JOURNAL_NOTE_MAX: 1500,
  GRATITUDE_MAX: 400,
  CALM_NOTE_MAX: 500,
  PAUSE_REASON_MAX: 300,
  PAUSE_RESOLUTION_MAX: 400,
  AGREEMENT_TITLE_MAX: 120,
  AGREEMENT_DETAIL_MAX: 500,
} as const;

export const COUPLE_ID_REGEX = /^[A-Z0-9-]{8,32}$/;
export const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLastDaysKeys(count: number): string[] {
  const keys: string[] = [];
  const base = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const dt = new Date(base);
    dt.setDate(base.getDate() - i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    keys.push(`${y}-${m}-${d}`);
  }
  return keys;
}

export function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatDayChip(dateKey: string): { weekday: string; day: string } {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const weekday = date.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '').slice(0, 3);
  return {
    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
    day: String(d),
  };
}

export function formatFullDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(y, m - 1, d);
  const text = date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatTimestampTime(ts: Timestamp | null): string {
  if (!ts) return '';
  try {
    return ts.toDate().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function daysSinceDate(dateKey: string): number | null {
  if (!DATE_KEY_REGEX.test(dateKey)) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff : null;
}
