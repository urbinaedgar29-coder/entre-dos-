import { useEffect, useState } from 'react';
import { Check, Wind } from 'lucide-react';
import { APP_IMAGES } from '../lib/constants';
import { closePauseSession, startPauseSession } from '../lib/coupleService';
import type { CoupleSpace, PauseSession } from '../lib/types';
import { formatTimestampTime, LIMITS } from '../lib/types';

interface PausaViewProps {
  myName: string;
  couple: CoupleSpace;
  pauses: PauseSession[];
  activePause: PauseSession | null;
  onToast: (message: string) => void;
}

const DURATIONS = [5, 10, 20, 30];

export function PausaView({
  myName,
  couple,
  pauses,
  activePause,
  onToast,
}: PausaViewProps) {
  const [duration, setDuration] = useState(20);
  const [reason, setReason] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());
  const [breathStep, setBreathStep] = useState<'Inhala despacio' | 'Sostén suave' | 'Exhala lento'>(
    'Inhala despacio'
  );

  useEffect(() => {
    if (!activePause) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activePause]);

  useEffect(() => {
    if (!activePause) return;
    let sec = 0;
    const cycle = window.setInterval(() => {
      sec = (sec + 1) % 14;
      if (sec < 4) setBreathStep('Inhala despacio');
      else if (sec < 8) setBreathStep('Sostén suave');
      else setBreathStep('Exhala lento');
    }, 1000);
    return () => window.clearInterval(cycle);
  }, [activePause]);

  const remainingMs = activePause ? Math.max(0, activePause.endsAtMs - nowMs) : 0;
  const remainingMin = Math.floor(remainingMs / 60000);
  const remainingSec = Math.floor((remainingMs % 60000) / 1000);
  const formattedTimer = `${String(remainingMin).padStart(2, '0')}:${String(remainingSec).padStart(2, '0')}`;

  async function handleStartPause(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await startPauseSession({
        coupleId: couple.inviteCode,
        requestedByName: myName,
        reason: reason || 'Necesito unos minutos para respirar y volver a escucharte con cariño.',
        durationMinutes: duration,
      });
      setReason('');
      onToast(`Pausa de ${duration} minutos iniciada. Respira con calma.`);
    } catch {
      onToast('No se pudo iniciar la pausa.');
    } finally {
      setBusy(false);
    }
  }

  async function handleClosePause(status: 'resuelta' | 'cancelada') {
    if (!activePause) return;
    setBusy(true);
    try {
      await closePauseSession({
        coupleId: couple.inviteCode,
        pauseId: activePause.id,
        status,
        resolutionNote,
      });
      setResolutionNote('');
      onToast(
        status === 'resuelta'
          ? 'Pausa cerrada en calma. Qué buen paso.'
          : 'Pausa finalizada.'
      );
    } catch {
      onToast('No se pudo cerrar la pausa.');
    } finally {
      setBusy(false);
    }
  }

  const pastPauses = pauses.filter((p) => p.status !== 'activa').slice(0, 8);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-normal tracking-tight text-[#1F2925]">
          Pausa para enfriar el enojo
        </h1>
        <p className="text-sm text-[#5A6660] max-w-2xl">
          Cuando el pulso se acelera es muy difícil escuchar con empatía. Tomar 20 minutos no es
          evadir el problema: es cuidar la forma en la que se hablan.
        </p>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          {activePause ? (
            <div className="space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#48695B]">
                  Pausa solicitada por {activePause.requestedByName}
                  {activePause.createdAt ? ` · ${formatTimestampTime(activePause.createdAt)}` : ''}
                </p>
                <p className="text-base text-[#1F2925] leading-relaxed">
                  “{activePause.reason || 'Necesito unos minutos para respirar y volver con calma.'}”
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-8 py-4">
                <div className="w-36 h-36 rounded-full bg-[#E8EFEA] border border-[#C9D8CE] flex flex-col items-center justify-center animate-breathe shrink-0">
                  <Wind className="w-5 h-5 text-[#48695B] mb-1" />
                  <span className="text-xs font-medium text-[#355245] text-center px-3">
                    {breathStep}
                  </span>
                </div>

                <div className="space-y-2 text-center sm:text-left">
                  <p className="text-xs text-[#7B8680]">Tiempo restante</p>
                  <p className="font-display text-5xl sm:text-6xl font-normal text-[#1F2925] tabular-nums tracking-tight">
                    {formattedTimer}
                  </p>
                  <p className="text-xs text-[#5A6660] max-w-xs">
                    {remainingMs === 0
                      ? 'Ya pasó el tiempo acordado. Si ambos se sienten listos, pueden retomar despacio.'
                      : 'Toma agua, camina un momento y suelta la mandíbula antes de escribir.'}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#EFECE6]">
                <label htmlFor="resolution-note" className="text-sm font-medium text-[#1F2925] block">
                  ¿Cómo regresas a la conversación? (opcional)
                </label>
                <input
                  id="resolution-note"
                  type="text"
                  maxLength={LIMITS.PAUSE_RESOLUTION_MAX}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Ej. Ya estoy más tranquilo, gracias por esperar"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B]"
                />
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleClosePause('resuelta')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Volver con calma</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleClosePause('cancelada')}
                    className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#EFECE6] text-[#1F2925] text-sm font-medium hover:bg-[#E2DFD7] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    Cerrar pausa
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleStartPause} className="space-y-6">
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-normal text-[#1F2925]">
                  Pedir un respiro respetuoso
                </h2>
                <p className="text-sm text-[#5A6660] leading-relaxed">
                  Tu pareja verá un mensaje amable confirmando que no te estás alejando enojado,
                  sino tomando un momento para volver más sereno.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-sm font-medium text-[#1F2925] block">
                  ¿Cuánto tiempo necesitas?
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {DURATIONS.map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setDuration(min)}
                      className={`min-h-[48px] rounded-xl border text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                        duration === min
                          ? 'bg-[#48695B] text-white border-[#48695B]'
                          : 'bg-[#F6F5F1] text-[#1F2925] border-[#E2DFD7] hover:bg-[#EFECE6]'
                      }`}
                    >
                      {min} min
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pause-reason" className="text-sm font-medium text-[#1F2925] block">
                  Mensaje breve para tu pareja (opcional)
                </label>
                <textarea
                  id="pause-reason"
                  rows={3}
                  maxLength={LIMITS.PAUSE_REASON_MAX}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ej. Necesito 20 minutos para respirar y volver a escucharte con cariño. No estoy huyendo del tema."
                  className="w-full px-4 py-3 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Wind className="w-4 h-4" />
                <span>{busy ? 'Iniciando...' : `Iniciar pausa de ${duration} minutos`}</span>
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="relative flex-1 min-h-[260px] rounded-2xl overflow-hidden bg-[#E8EFEA] border border-[#E2DFD7]">
            {!imgFailed ? (
              <img
                src={APP_IMAGES.calmWater}
                alt="Agua tranquila con ondas suaves junto a piedras de río"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 bg-gradient-to-br from-[#E8EFEA] to-[#DCE5DF]">
                <Wind className="w-10 h-10 text-[#48695B]" />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#1F2925]/75 via-[#1F2925]/35 to-transparent">
              <p className="font-display italic text-white text-base leading-snug">
                “Antes de decir algo que duela, date permiso de bajar un cambio.”
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-2.5">
            <h3 className="text-sm font-semibold text-[#1F2925]">Qué ayuda durante la pausa</h3>
            <ul className="space-y-2 text-sm text-[#5A6660] leading-relaxed">
              <li>1. Evita repasar argumentos o imaginar la pelea en tu cabeza.</li>
              <li>2. Toma un vaso de agua fría o lava tu cara para relajar el cuerpo.</li>
              <li>3. Regresa a la hora prometida con una frase en primera persona (“yo siento...”).</li>
            </ul>
          </div>
        </div>
      </section>

      {pastPauses.length > 0 && (
        <section className="space-y-3 pt-2">
          <h2 className="font-display text-xl font-normal text-[#1F2925]">
            Historial de pausas
          </h2>
          <div className="divide-y divide-[#E2DFD7] bg-white border border-[#E2DFD7] rounded-2xl">
            {pastPauses.map((p) => (
              <div key={p.id} className="p-5 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B8680]">
                  <span className="font-medium text-[#1F2925]">{p.requestedByName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{p.durationMinutes} min</span>
                  <span aria-hidden="true">·</span>
                  <span>{p.status === 'resuelta' ? 'Resuelta en calma' : 'Finalizada'}</span>
                </div>
                {p.resolutionNote && (
                  <p className="text-sm text-[#4A5550]">{p.resolutionNote}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
