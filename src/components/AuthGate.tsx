import { useState } from 'react';
import { ArrowRight, BookOpen, HeartHandshake, MessageCircle, Timer } from 'lucide-react';
import { APP_IMAGES } from '../lib/constants';
import { createCoupleSpace, joinCoupleSpace } from '../lib/coupleService';
import { LIMITS } from '../lib/types';
import { PWAInstallButton } from './PWAInstallButton';

interface SignInViewProps {
  onSignIn: () => Promise<void>;
  loading: boolean;
  error: string;
}

export function SignInView({ onSignIn, loading, error }: SignInViewProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#1F2925] flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between gap-8">
        <span className="font-display text-2xl font-medium tracking-tight whitespace-nowrap shrink-0">
          Entre Dos
        </span>
        <button
          type="button"
          onClick={onSignIn}
          disabled={loading}
          className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {loading ? 'Entrando...' : 'Iniciar sesión'}
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-6 lg:py-10 flex flex-col justify-center gap-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium text-[#5A6660] tracking-wide">
              Diario compartido · Calma · Acuerdos
            </p>
            <h1 className="font-display text-[clamp(2.4rem,4.4vw,3.6rem)] leading-[1.08] font-normal tracking-tight text-[#1F2925]">
              Un lugar tranquilo para escucharse antes de pelear
            </h1>
            <p className="text-base text-[#5A6660] leading-relaxed max-w-xl">
              Escribe cómo se sintió tu día, envía recordatorios breves de paciencia, pide pausas
              sanas de veinte minutos cuando suba el tono y construyan acuerdos que sí cuidan la
              relación.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={onSignIn}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <span>{loading ? 'Conectando...' : 'Entrar con Google'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <PWAInstallButton variant="default" />
            </div>
            <p className="text-xs text-[#7B8680]">
              Espacio privado para dos personas con código único
            </p>

            {error && (
              <p className="text-sm text-[#844F48] bg-[#F5ECEA] border border-[#E2CBC7] rounded-xl px-4 py-3">
                {error}
              </p>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full h-72 sm:h-96 lg:h-full lg:min-h-[420px] rounded-2xl overflow-hidden bg-[#E8EFEA] border border-[#E2DFD7]">
              {!imgFailed ? (
                <img
                  src={APP_IMAGES.heroTea}
                  alt="Dos tazas de té y un diario abierto sobre una mesa de madera en luz suave de mañana"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#E8EFEA] to-[#EFECE6]">
                  <BookOpen className="w-10 h-10 text-[#48695B] mb-3" />
                  <p className="font-display text-xl text-[#1F2925]">Dos voces, un solo diario</p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1F2925]/70 via-[#1F2925]/30 to-transparent flex items-end p-6">
                <p className="font-display italic text-white text-base sm:text-lg leading-snug max-w-md">
                  “El enojo busca ganar la discusión; la paciencia busca cuidar la relación.”
                </p>
              </div>
            </div>
          </div>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-8 border-t border-[#E2DFD7]">
          <div className="space-y-2">
            <BookOpen className="w-5 h-5 text-[#48695B]" />
            <h2 className="text-base font-semibold text-[#1F2925]">Diario compartido</h2>
            <p className="text-sm text-[#5A6660] leading-relaxed">
              Notas diarias de ánimo, energía, paciencia y qué necesita cada uno hoy.
            </p>
          </div>
          <div className="space-y-2">
            <Timer className="w-5 h-5 text-[#48695B]" />
            <h2 className="text-base font-semibold text-[#1F2925]">Pausa de 20 minutos</h2>
            <p className="text-sm text-[#5A6660] leading-relaxed">
              Temporizador con respiración guiada y aviso respetuoso para enfriar discusiones.
            </p>
          </div>
          <div className="space-y-2">
            <MessageCircle className="w-5 h-5 text-[#48695B]" />
            <h2 className="text-base font-semibold text-[#1F2925]">Mensajes y traductor</h2>
            <p className="text-sm text-[#5A6660] leading-relaxed">
              Recordatorios de calma y guía para transformar reclamos en frases que sí unen.
            </p>
          </div>
          <div className="space-y-2">
            <HeartHandshake className="w-5 h-5 text-[#48695B]" />
            <h2 className="text-base font-semibold text-[#1F2925]">Acuerdos de paz</h2>
            <p className="text-sm text-[#5A6660] leading-relaxed">
              Límites sanos confirmados por ambos para evitar que las mismas peleas se repitan.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

interface CoupleOnboardingProps {
  defaultName: string;
  onComplete: (coupleId: string) => void;
  onSignOut: () => void;
}

export function CoupleOnboarding({ defaultName, onComplete, onSignOut }: CoupleOnboardingProps) {
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [myName, setMyName] = useState(defaultName);
  const [spaceName, setSpaceName] = useState('Nuestro Espacio');
  const [anniversaryDate, setAnniversaryDate] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!myName.trim()) {
      setError('Escribe cómo quieres que te llamemos.');
      return;
    }
    setBusy(true);
    try {
      const code = await createCoupleSpace({
        spaceName,
        myName,
        anniversaryDate,
      });
      onComplete(code);
    } catch {
      setError('No pudimos crear el espacio. Verifica tu conexión e intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!myName.trim()) {
      setError('Escribe cómo quieres que te llamemos.');
      return;
    }
    setBusy(true);
    try {
      const res = await joinCoupleSpace({
        inviteCode,
        myName,
      });
      if (!res.ok || !res.coupleId) {
        setError(res.error || 'No fue posible unirse con ese código.');
        return;
      }
      onComplete(res.coupleId);
    } catch {
      setError('No pudimos conectarnos con ese espacio.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#1F2925] flex flex-col">
      <header className="w-full max-w-4xl mx-auto px-6 py-6 flex items-center justify-between gap-6">
        <span className="font-display text-2xl font-medium tracking-tight">Entre Dos</span>
        <button
          type="button"
          onClick={onSignOut}
          className="text-sm text-[#5A6660] hover:text-[#1F2925] min-h-[44px] px-3 whitespace-nowrap"
        >
          Cerrar sesión
        </button>
      </header>

      <main className="flex-1 w-full max-w-xl mx-auto px-6 py-8 flex flex-col justify-center">
        <div className="bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-normal tracking-tight">
              Preparen su espacio compartido
            </h1>
            <p className="text-sm text-[#5A6660] leading-relaxed">
              Uno crea el espacio y recibe un código único para enviárselo a su pareja. Todo se
              sincroniza en tiempo real y permanece privado.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFECE6] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setError('');
              }}
              className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'create'
                  ? 'bg-white text-[#1F2925] shadow-sm'
                  : 'text-[#5A6660] hover:text-[#1F2925]'
              }`}
            >
              Crear espacio
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('join');
                setError('');
              }}
              className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'join'
                  ? 'bg-white text-[#1F2925] shadow-sm'
                  : 'text-[#5A6660] hover:text-[#1F2925]'
              }`}
            >
              Tengo un código
            </button>
          </div>

          {mode === 'create' ? (
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="create-my-name" className="text-sm font-medium text-[#1F2925]">
                  Tu nombre o apodo
                </label>
                <input
                  id="create-my-name"
                  type="text"
                  maxLength={LIMITS.DISPLAY_NAME_MAX}
                  value={myName}
                  onChange={(e) => setMyName(e.target.value)}
                  placeholder="Ej. Ana o Edgar"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="space-name" className="text-sm font-medium text-[#1F2925]">
                  Nombre del espacio
                </label>
                <input
                  id="space-name"
                  type="text"
                  maxLength={LIMITS.COUPLE_NAME_MAX}
                  value={spaceName}
                  onChange={(e) => setSpaceName(e.target.value)}
                  placeholder="Nuestro Espacio"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="anniversary" className="text-sm font-medium text-[#1F2925]">
                  Fecha de aniversario (opcional)
                </label>
                <input
                  id="anniversary"
                  type="date"
                  value={anniversaryDate}
                  onChange={(e) => setAnniversaryDate(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B] tabular-nums"
                />
              </div>

              {error && (
                <p className="text-sm text-[#844F48] bg-[#F5ECEA] border border-[#E2CBC7] rounded-xl px-4 py-2.5">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60"
              >
                {busy ? 'Creando espacio...' : 'Crear nuestro espacio'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleJoin} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="join-my-name" className="text-sm font-medium text-[#1F2925]">
                  Tu nombre o apodo
                </label>
                <input
                  id="join-my-name"
                  type="text"
                  maxLength={LIMITS.DISPLAY_NAME_MAX}
                  value={myName}
                  onChange={(e) => setMyName(e.target.value)}
                  placeholder="Ej. Laura o Carlos"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="invite-code" className="text-sm font-medium text-[#1F2925]">
                  Código de invitación de tu pareja
                </label>
                <input
                  id="invite-code"
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="ENTRE-8F2K9P"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm tracking-wider uppercase text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B] tabular-nums"
                />
              </div>

              {error && (
                <p className="text-sm text-[#844F48] bg-[#F5ECEA] border border-[#E2CBC7] rounded-xl px-4 py-2.5">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60"
              >
                {busy ? 'Uniéndome...' : 'Unirme al espacio'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
