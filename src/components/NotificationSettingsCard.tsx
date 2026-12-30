import { Bell, BellOff, Send } from 'lucide-react';
import { DAILY_REMINDERS } from '../lib/constants';
import {
  getNotificationPermission,
  getReminderScheduleSlots,
  requestNotificationPermission,
  showSystemNotification,
  type NotificationPrefs,
} from '../lib/notifications';

interface NotificationSettingsCardProps {
  prefs: NotificationPrefs;
  onChangePrefs: (next: NotificationPrefs) => void;
  onToast: (message: string) => void;
}

export function NotificationSettingsCard({
  prefs,
  onChangePrefs,
  onToast,
}: NotificationSettingsCardProps) {
  const permission = getNotificationPermission();
  const isBlocked = permission === 'denied';
  const isUnsupported = permission === 'unsupported';
  const activeSlots = getReminderScheduleSlots(prefs);

  async function handleEnableToggle() {
    if (isUnsupported) {
      onToast('Tu navegador no admite notificaciones.');
      return;
    }

    if (prefs.enabled && permission === 'granted') {
      onChangePrefs({ ...prefs, enabled: false });
      onToast('Recordatorios en este dispositivo pausados.');
      return;
    }

    const result = await requestNotificationPermission();
    if (result === 'granted') {
      onChangePrefs({ ...prefs, enabled: true });
      const sample = DAILY_REMINDERS[0];
      await showSystemNotification({
        title: 'Entre Dos · Recordatorios activados',
        body: sample.text,
        tag: 'entre-dos-welcome',
      });
      onToast('Listo: ya activaste los recordatorios de calma.');
    } else if (result === 'denied') {
      onChangePrefs({ ...prefs, enabled: false });
      onToast('Las notificaciones están bloqueadas en el navegador.');
    } else {
      onToast('Acepta el permiso del navegador para recibir avisos.');
    }
  }

  async function handleTestNotification() {
    if (permission !== 'granted') {
      const result = await requestNotificationPermission();
      if (result !== 'granted') {
        onToast('Primero permite las notificaciones en tu navegador.');
        return;
      }
      onChangePrefs({ ...prefs, enabled: true });
    }

    const sample = DAILY_REMINDERS[Math.floor(Math.random() * DAILY_REMINDERS.length)];
    const ok = await showSystemNotification({
      title: `Entre Dos · ${sample.theme}`,
      body: sample.text,
      tag: `entre-dos-test-${Date.now()}`,
    });
    if (ok) {
      onToast('Notificación de prueba enviada.');
    } else {
      onToast('No se pudo mostrar la notificación. Revisa los permisos del sistema.');
    }
  }

  return (
    <div className="bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-normal text-[#1F2925]">
            Recordatorios y avisos
          </h3>
          <p className="text-xs text-[#5A6660] leading-relaxed">
            Recibe mensajes de paciencia y avisos cuando tu pareja escriba o pida una pausa.
          </p>
        </div>
        {prefs.enabled && permission === 'granted' ? (
          <Bell className="w-5 h-5 text-[#48695B] shrink-0 mt-1" />
        ) : (
          <BellOff className="w-5 h-5 text-[#7B8680] shrink-0 mt-1" />
        )}
      </div>

      {isBlocked && (
        <p className="text-xs text-[#844F48] bg-[#F5ECEA] border border-[#E2CBC7] rounded-xl px-3.5 py-2.5 leading-relaxed">
          Las notificaciones están bloqueadas en este navegador. Abre los ajustes del sitio (ícono
          junto a la dirección) y cambia Notificaciones a “Permitir”.
        </p>
      )}

      {isUnsupported && (
        <p className="text-xs text-[#5A6660] bg-[#EFECE6] rounded-xl px-3.5 py-2.5 leading-relaxed">
          En iPhone necesitas agregar la app a la pantalla de inicio (iOS 16.4+) para activar
          notificaciones.
        </p>
      )}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleEnableToggle}
          className={`flex-1 min-w-[160px] min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            prefs.enabled && permission === 'granted'
              ? 'bg-[#EFECE6] text-[#1F2925] hover:bg-[#E5E0D7]'
              : 'bg-[#48695B] text-white hover:bg-[#3B584B]'
          }`}
        >
          {prefs.enabled && permission === 'granted'
            ? 'Pausar notificaciones'
            : 'Activar notificaciones'}
        </button>

        <button
          type="button"
          onClick={handleTestNotification}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#E2DFD7] bg-white text-[#1F2925] text-sm font-medium hover:bg-[#F6F5F1] transition-colors whitespace-nowrap cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Probar ahora</span>
        </button>
      </div>

      <div className="space-y-4 pt-3 border-t border-[#EFECE6]">
        <div className="space-y-2">
          <span className="text-xs font-medium text-[#5A6660] block">
            Frecuencia de recordatorios de paciencia
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFECE6] rounded-xl">
            <button
              type="button"
              onClick={() => onChangePrefs({ ...prefs, frequency: '1x' })}
              className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                prefs.frequency === '1x'
                  ? 'bg-white text-[#1F2925] shadow-sm'
                  : 'text-[#5A6660]'
              }`}
            >
              1 vez al día
            </button>
            <button
              type="button"
              onClick={() => onChangePrefs({ ...prefs, frequency: '3x' })}
              className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                prefs.frequency === '3x'
                  ? 'bg-white text-[#1F2925] shadow-sm'
                  : 'text-[#5A6660]'
              }`}
            >
              3 veces al día
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <label htmlFor="reminder-time" className="text-xs font-medium text-[#5A6660]">
            {prefs.frequency === '1x' ? 'Hora del recordatorio' : 'Primer recordatorio'}
          </label>
          <input
            id="reminder-time"
            type="time"
            value={prefs.dailyTime}
            onChange={(e) => {
              if (e.target.value) onChangePrefs({ ...prefs, dailyTime: e.target.value });
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] tabular-nums"
          />
        </div>

        <p className="text-xs text-[#7B8680] tabular-nums">
          Horarios activos: {activeSlots.join(' · ')}
        </p>

        <div className="space-y-2.5 pt-2 border-t border-[#EFECE6]">
          <p className="text-xs font-medium text-[#5A6660]">Avisarme también cuando mi pareja:</p>
          <label className="flex items-center gap-3 text-sm text-[#1F2925] cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={prefs.notifyPartnerNotes}
              onChange={(e) => onChangePrefs({ ...prefs, notifyPartnerNotes: e.target.checked })}
              className="w-4 h-4 accent-[#48695B]"
            />
            <span>Envíe un mensaje de calma o cariño</span>
          </label>
          <label className="flex items-center gap-3 text-sm text-[#1F2925] cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={prefs.notifyPartnerJournal}
              onChange={(e) =>
                onChangePrefs({ ...prefs, notifyPartnerJournal: e.target.checked })
              }
              className="w-4 h-4 accent-[#48695B]"
            />
            <span>Escriba su nota en el diario</span>
          </label>
          <label className="flex items-center gap-3 text-sm text-[#1F2925] cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={prefs.notifyPartnerPause}
              onChange={(e) => onChangePrefs({ ...prefs, notifyPartnerPause: e.target.checked })}
              className="w-4 h-4 accent-[#48695B]"
            />
            <span>Pida una pausa de 20 minutos</span>
          </label>
        </div>

        <p className="text-[11px] text-[#7B8680] leading-relaxed">
          Al no usar servidor de push externo, estos avisos llegan mientras la app está abierta o
          activa en segundo plano en tu teléfono.
        </p>
      </div>
    </div>
  );
}
