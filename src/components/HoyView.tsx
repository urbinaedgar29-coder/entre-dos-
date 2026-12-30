import { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  Copy,
  RefreshCw,
  Send,
  Timer,
} from 'lucide-react';
import { APP_IMAGES, DAILY_REMINDERS, getMoodMeta } from '../lib/constants';
import { markCalmNoteRead, sendCalmNote } from '../lib/coupleService';
import {
  getNotificationPermission,
  requestNotificationPermission,
  showSystemNotification,
  type NotificationPrefs,
} from '../lib/notifications';
import type {
  AppView,
  CalmNote,
  CoupleSpace,
  JournalEntry,
  PauseSession,
  PeaceAgreement,
} from '../lib/types';
import { daysSinceDate, formatFullDate, getTodayDateKey } from '../lib/types';

interface HoyViewProps {
  uid: string;
  myName: string;
  partnerName: string;
  couple: CoupleSpace;
  entries: JournalEntry[];
  calmNotes: CalmNote[];
  pauses: PauseSession[];
  agreements: PeaceAgreement[];
  activePause: PauseSession | null;
  onNavigate: (view: AppView) => void;
  onToast: (message: string) => void;
  notificationPrefs: NotificationPrefs;
  onChangeNotificationPrefs: (next: NotificationPrefs) => void;
}

export function HoyView({
  uid,
  myName,
  partnerName,
  couple,
  entries,
  calmNotes,
  pauses,
  agreements,
  activePause,
  onNavigate,
  onToast,
  notificationPrefs,
  onChangeNotificationPrefs,
}: HoyViewProps) {
  const todayKey = getTodayDateKey();
  const daySeed = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const [reminderIndex, setReminderIndex] = useState(daySeed % DAILY_REMINDERS.length);
  const [sendingReminder, setSendingReminder] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const reminder = DAILY_REMINDERS[reminderIndex];
  const myTodayEntry = entries.find((e) => e.dateKey === todayKey && e.authorId === uid) ?? null;
  const partnerTodayEntry =
    entries.find((e) => e.dateKey === todayKey && e.authorId !== uid) ?? null;

  const unreadPartnerNotes = calmNotes.filter((n) => n.senderId !== uid && !n.isRead);
  const daysTogether = couple.anniversaryDate ? daysSinceDate(couple.anniversaryDate) : null;
  const partnerJoined = Boolean(couple.member2Id);

  const thisMonthPrefix = todayKey.slice(0, 7);
  const monthEntriesCount = entries.filter((e) => e.dateKey.startsWith(thisMonthPrefix)).length;
  const mutualAgreementsCount = agreements.filter((a) => a.acceptedByIds.length >= 2).length;

  async function handleSendReminder() {
    setSendingReminder(true);
    try {
      await sendCalmNote({
        coupleId: couple.inviteCode,
        senderName: myName,
        category: 'paciencia',
        message: reminder.text,
      });
      onToast(
        partnerJoined
          ? `Recordatorio enviado a ${partnerName}.`
          : `Guardado en tu espacio. Tu pareja aún no se une con ${couple.inviteCode}.`
      );
    } catch {
      onToast('No se pudo enviar el recordatorio.');
    } finally {
      setSendingReminder(false);
    }
  }

  async function handleCopyInvite() {
    try {
      await navigator.clipboard.writeText(couple.inviteCode);
      setCopied(true);
      onToast(`Código copiado: ${couple.inviteCode}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast(`Código de invitación: ${couple.inviteCode}`);
    }
  }

  async function handleMarkRead(noteId: string) {
    try {
      await markCalmNoteRead(couple.inviteCode, noteId);
    } catch {
      onToast('No se pudo actualizar el mensaje.');
    }
  }

  const notifPermission = getNotificationPermission();
  const needsNotifPrompt =
    notifPermission !== 'unsupported' &&
    notifPermission !== 'denied' &&
    !(notificationPrefs.enabled && notifPermission === 'granted');

  async function handleActivateNotifications() {
    const perm = await requestNotificationPermission();
    if (perm === 'granted') {
      onChangeNotificationPrefs({ ...notificationPrefs, enabled: true });
      await showSystemNotification({
        title: 'Entre Dos · Recordatorios activados',
        body: reminder.text,
        tag: 'entre-dos-activated',
      });
      onToast('Recordatorios activados en este dispositivo.');
    } else if (perm === 'denied') {
      onToast('Permiso bloqueado. Puedes activarlo en los ajustes de tu navegador.');
    }
  }

  return (
    <div className="space-y-8">
      {/* Active Pause Banner */}
      {activePause && (
        <section className="bg-[#F5ECEA] border border-[#E2CBC7] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#844F48]">
              Pausa de calma activa · {activePause.requestedByName}
            </p>
            <p className="text-sm sm:text-base text-[#1F2925]">
              “{activePause.reason || 'Necesito unos minutos para respirar y volver con calma.'}”
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pausa')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#844F48] text-white text-sm font-medium hover:bg-[#6F413B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Timer className="w-4 h-4" />
            <span>Ir al temporizador</span>
          </button>
        </section>
      )}

      {/* Partner Invite Banner if waiting for Partner 2 */}
      {!partnerJoined && (
        <section className="bg-[#E8EFEA] border border-[#C9D8CE] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-medium text-[#1F2925]">
              Invita a tu pareja a este espacio
            </h2>
            <p className="text-sm text-[#4A5B53]">
              Comparte el código <strong className="tabular-nums tracking-wide text-[#1F2925]">{couple.inviteCode}</strong> para que ambos puedan escribir y recibir recordatorios.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copiado' : 'Copiar código'}</span>
          </button>
        </section>
      )}

      {/* Notification Activation Prompt */}
      {needsNotifPrompt && (
        <section className="bg-white border border-[#E2DFD7] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#1F2925]">
              ¿No te están llegando los recordatorios?
            </h2>
            <p className="text-sm text-[#5A6660]">
              Activa los avisos en este dispositivo para recibir mensajes de paciencia y alertas
              cuando tu pareja escriba.
            </p>
          </div>
          <button
            type="button"
            onClick={handleActivateNotifications}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span>Activar avisos</span>
          </button>
        </section>
      )}

      {/* Hero Split: Daily Patience Reminder + Editorial Image */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B8680]">
              <span>{couple.name}</span>
              <span aria-hidden="true">·</span>
              <span>{formatFullDate(todayKey)}</span>
              {daysTogether !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{daysTogether} días juntos</span>
                </>
              )}
            </div>

            <div className="space-y-3 pt-1">
              <p className="text-xs font-medium text-[#48695B]">
                Recordatorio de hoy · {reminder.theme}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.1rem] leading-[1.2] font-normal text-[#1F2925]">
                “{reminder.text}”
              </h1>
              <p className="text-sm sm:text-base text-[#5A6660] leading-relaxed max-w-xl">
                {reminder.tip}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#EFECE6]">
            <button
              type="button"
              onClick={handleSendReminder}
              disabled={sendingReminder}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{sendingReminder ? 'Enviando...' : 'Enviar este recordatorio'}</span>
            </button>
            <button
              type="button"
              onClick={() => setReminderIndex((i) => (i + 1) % DAILY_REMINDERS.length)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#EFECE6] text-[#1F2925] text-sm font-medium hover:bg-[#E5E0D7] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Otro mensaje</span>
            </button>
          </div>
          {!partnerJoined && (
            <p className="text-xs text-[#7B8680] leading-relaxed">
              Tu pareja aún no se ha unido con el código {couple.inviteCode}.
            </p>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-64 sm:h-72 lg:h-full lg:min-h-[300px] rounded-2xl overflow-hidden bg-[#E8EFEA] border border-[#E2DFD7]">
            {!imgFailed ? (
              <img
                src={APP_IMAGES.heroTea}
                alt="Dos tazas de té y un diario abierto en la mesa"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#E8EFEA] to-[#EFECE6]">
                <BookOpen className="w-9 h-9 text-[#48695B] mb-2" />
                <p className="font-display text-lg text-[#1F2925]">Un respiro cada día</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#1F2925]/75 via-[#1F2925]/35 to-transparent flex items-end justify-between gap-4">
              <div className="text-white">
                <p className="text-xs text-white/80">¿La conversación se está calentando?</p>
                <p className="text-sm font-medium">Baja el ritmo antes de contestar</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('pausa')}
                className="px-4 py-2 min-h-[40px] rounded-xl bg-white text-[#1F2925] text-xs font-medium hover:bg-[#F6F5F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Pedir pausa
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Dual Check-In Status */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs text-[#7B8680]">
              <span>Tu nota de hoy</span>
              <span aria-hidden="true"> · </span>
              <span className="text-[#1F2925] font-medium">{myName}</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('diario')}
              className="text-sm font-medium text-[#48695B] hover:underline whitespace-nowrap cursor-pointer"
            >
              {myTodayEntry ? 'Editar nota' : 'Escribir ahora'}
            </button>
          </div>
          {myTodayEntry ? (
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#1F2925]">
                Ánimo: {getMoodMeta(myTodayEntry.mood).label} · Energía{' '}
                <span className="tabular-nums">{myTodayEntry.energy}/5</span> · Paciencia{' '}
                <span className="tabular-nums">{myTodayEntry.patienceLevel}/5</span>
              </p>
              <p className="text-sm text-[#5A6660] leading-relaxed line-clamp-3">
                {myTodayEntry.note}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-[#5A6660]">
                Aún no cuentas cómo se sintió tu día. Compartir tu nivel de energía ayuda a evitar
                malentendidos.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('diario')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#48695B] hover:text-[#3B584B] min-h-[40px] cursor-pointer"
              >
                <span>Abrir el diario de hoy</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs text-[#7B8680]">
              <span>Nota de tu pareja</span>
              <span aria-hidden="true"> · </span>
              <span className="text-[#1F2925] font-medium">
                {partnerJoined ? partnerName : 'Por unirse'}
              </span>
            </div>
            {partnerTodayEntry && (
              <button
                type="button"
                onClick={() => onNavigate('diario')}
                className="text-sm font-medium text-[#48695B] hover:underline whitespace-nowrap cursor-pointer"
              >
                Responder cariño
              </button>
            )}
          </div>
          {partnerTodayEntry ? (
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#1F2925]">
                Ánimo: {getMoodMeta(partnerTodayEntry.mood).label} · Energía{' '}
                <span className="tabular-nums">{partnerTodayEntry.energy}/5</span> · Paciencia{' '}
                <span className="tabular-nums">{partnerTodayEntry.patienceLevel}/5</span>
              </p>
              <p className="text-sm text-[#5A6660] leading-relaxed line-clamp-3">
                {partnerTodayEntry.note}
              </p>
              {partnerTodayEntry.needToday && (
                <p className="text-xs text-[#48695B]">
                  Hoy necesita: {partnerTodayEntry.needToday}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-[#5A6660] leading-relaxed">
              {partnerJoined
                ? `${partnerName} todavía no ha escrito su nota de hoy. Puedes enviarle un recordatorio breve de cariño.`
                : 'Cuando tu pareja use el código de invitación, aquí verás su estado de ánimo cada día.'}
            </p>
          )}
        </div>
      </section>

      {/* Unread Calm Notes from Partner */}
      {unreadPartnerNotes.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-normal text-[#1F2925]">
              Mensajitos sin leer de {partnerName}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('mensajes')}
              className="text-sm text-[#48695B] hover:underline whitespace-nowrap cursor-pointer"
            >
              Ver todos
            </button>
          </div>
          <div className="divide-y divide-[#E2DFD7] bg-white border border-[#E2DFD7] rounded-2xl">
            {unreadPartnerNotes.slice(0, 3).map((note) => (
              <div
                key={note.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#7B8680]">
                    {note.senderName} · {note.category.charAt(0).toUpperCase() + note.category.slice(1)}
                  </p>
                  <p className="text-sm sm:text-base text-[#1F2925] leading-relaxed">
                    “{note.message}”
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleMarkRead(note.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#EFECE6] text-[#1F2925] text-xs font-medium hover:bg-[#E5E0D7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Leído</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quiet 4-Column Overview Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-[#E2DFD7]">
        <div className="space-y-1">
          <p className="text-3xl font-display text-[#1F2925] tabular-nums">{monthEntriesCount}</p>
          <p className="text-sm font-medium text-[#1F2925]">Notas este mes</p>
          <p className="text-xs text-[#7B8680]">Entradas compartidas</p>
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-display text-[#1F2925] tabular-nums">{calmNotes.length}</p>
          <p className="text-sm font-medium text-[#1F2925]">Recordatorios</p>
          <p className="text-xs text-[#7B8680]">Mensajes de calma enviados</p>
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-display text-[#1F2925] tabular-nums">{pauses.length}</p>
          <p className="text-sm font-medium text-[#1F2925]">Pausas sanas</p>
          <p className="text-xs text-[#7B8680]">Discusiones enfriadas a tiempo</p>
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-display text-[#1F2925] tabular-nums">
            {mutualAgreementsCount}/{agreements.length}
          </p>
          <p className="text-sm font-medium text-[#1F2925]">Acuerdos activos</p>
          <p className="text-xs text-[#7B8680]">Confirmados por ambos</p>
        </div>
      </section>
    </div>
  );
}
