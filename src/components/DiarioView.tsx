import { useEffect, useState } from 'react';
import { Check, Heart } from 'lucide-react';
import {
  getAckLabel,
  getMoodMeta,
  MOOD_OPTIONS,
  NEED_SUGGESTIONS,
  PARTNER_ACKS,
} from '../lib/constants';
import { reactToPartnerEntry, saveJournalEntry } from '../lib/coupleService';
import type { CoupleSpace, JournalEntry, MoodType, PartnerAckType } from '../lib/types';
import {
  formatDayChip,
  formatFullDate,
  formatShortDate,
  getLastDaysKeys,
  getTodayDateKey,
  LIMITS,
} from '../lib/types';

interface DiarioViewProps {
  uid: string;
  myName: string;
  partnerName: string;
  couple: CoupleSpace;
  entries: JournalEntry[];
  onToast: (message: string) => void;
}

export function DiarioView({
  uid,
  myName,
  partnerName,
  couple,
  entries,
  onToast,
}: DiarioViewProps) {
  const recentDays = getLastDaysKeys(7);
  const [selectedDate, setSelectedDate] = useState(getTodayDateKey());

  const myEntry =
    entries.find((e) => e.dateKey === selectedDate && e.authorId === uid) ?? null;
  const partnerEntry =
    entries.find((e) => e.dateKey === selectedDate && e.authorId !== uid) ?? null;

  const [mood, setMood] = useState<MoodType>('tranquilo');
  const [energy, setEnergy] = useState(3);
  const [patienceLevel, setPatienceLevel] = useState(4);
  const [needToday, setNeedToday] = useState('');
  const [note, setNote] = useState('');
  const [gratitude, setGratitude] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (myEntry) {
      setMood(myEntry.mood);
      setEnergy(myEntry.energy);
      setPatienceLevel(myEntry.patienceLevel);
      setNeedToday(myEntry.needToday);
      setNote(myEntry.note);
      setGratitude(myEntry.gratitude);
    } else {
      setMood('tranquilo');
      setEnergy(3);
      setPatienceLevel(4);
      setNeedToday('');
      setNote('');
      setGratitude('');
    }
  }, [myEntry, selectedDate]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) {
      onToast('Escribe unas líneas sobre cómo te sentiste hoy.');
      return;
    }
    setSaving(true);
    try {
      await saveJournalEntry({
        coupleId: couple.inviteCode,
        existingEntryId: myEntry?.id,
        authorName: myName,
        dateKey: selectedDate,
        mood,
        energy,
        patienceLevel,
        needToday,
        note,
        gratitude,
      });
      onToast(myEntry ? 'Tu nota diaria fue actualizada.' : 'Nota guardada en el diario compartido.');
    } catch {
      onToast('No pudimos guardar tu nota. Intenta nuevamente.');
    } finally {
      setSaving(false);
    }
  }

  async function handleReact(entry: JournalEntry, ack: Exclude<PartnerAckType, ''>) {
    try {
      await reactToPartnerEntry({
        coupleId: couple.inviteCode,
        entryId: entry.id,
        ack,
      });
      onToast('Le enviaste un gesto de empatía a tu pareja.');
    } catch {
      onToast('No se pudo enviar la reacción.');
    }
  }

  const historyEntries = entries
    .filter((e) => e.dateKey !== selectedDate)
    .slice(0, 10);

  return (
    <div className="space-y-8">
      {/* Header + 7-Day Scroller */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-normal tracking-tight text-[#1F2925]">
              Diario compartido
            </h1>
            <p className="text-sm text-[#5A6660]">
              {formatFullDate(selectedDate)} · Contar cómo nos sentimos baja la tensión antes de
              hablar
            </p>
          </div>
          <input
            type="date"
            aria-label="Seleccionar fecha"
            value={selectedDate}
            max={getTodayDateKey()}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E2DFD7] bg-white text-sm text-[#1F2925] tabular-nums self-start sm:self-auto"
          />
        </div>

        <div className="grid grid-cols-7 gap-2 overflow-x-auto pb-1">
          {recentDays.map((key) => {
            const chip = formatDayChip(key);
            const active = key === selectedDate;
            const hasMine = entries.some((e) => e.dateKey === key && e.authorId === uid);
            const hasPartner = entries.some((e) => e.dateKey === key && e.authorId !== uid);
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDate(key)}
                className={`min-h-[60px] rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#48695B] text-white border-[#48695B]'
                    : 'bg-white text-[#1F2925] border-[#E2DFD7] hover:bg-[#EFECE6]'
                }`}
              >
                <span className={`text-[11px] ${active ? 'text-white/80' : 'text-[#7B8680]'}`}>
                  {chip.weekday}
                </span>
                <span className="text-base font-semibold tabular-nums">{chip.day}</span>
                <span className={`text-[10px] tabular-nums ${active ? 'text-white/80' : 'text-[#7B8680]'}`}>
                  {hasMine && hasPartner ? '2/2' : hasMine || hasPartner ? '1/2' : '—'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Dual Voice Split: My Note Composer + Partner's Note */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-7 space-y-6"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-normal text-[#1F2925]">
              Tu día · {myName}
            </h2>
            {myEntry?.partnerAck && (
              <span className="text-xs font-medium text-[#48695B]">
                {partnerName}: “{getAckLabel(myEntry.partnerAck)}”
              </span>
            )}
          </div>

          {/* Mood */}
          <div className="space-y-2.5">
            <label className="text-sm font-medium text-[#1F2925] block">
              ¿Cómo te sentiste hoy?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MOOD_OPTIONS.map((item) => {
                const selected = mood === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setMood(item.value)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-medium transition-colors text-left cursor-pointer ${
                      selected
                        ? item.toneClass
                        : 'bg-[#F6F5F1] text-[#5A6660] border-[#E2DFD7] hover:bg-[#EFECE6]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#7B8680]">{getMoodMeta(mood).hint}</p>
          </div>

          {/* Energy & Patience Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="energy-range" className="font-medium text-[#1F2925]">
                  Nivel de energía
                </label>
                <span className="font-medium text-[#48695B] tabular-nums">{energy} / 5</span>
              </div>
              <input
                id="energy-range"
                type="range"
                min={1}
                max={5}
                step={1}
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                className="w-full accent-[#48695B] h-2 bg-[#EFECE6] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-xs text-[#7B8680]">
                <span>Agotado</span>
                <span>Con ánimo</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="patience-range" className="font-medium text-[#1F2925]">
                  Nivel de paciencia
                </label>
                <span className="font-medium text-[#48695B] tabular-nums">{patienceLevel} / 5</span>
              </div>
              <input
                id="patience-range"
                type="range"
                min={1}
                max={5}
                step={1}
                value={patienceLevel}
                onChange={(e) => setPatienceLevel(Number(e.target.value))}
                className="w-full accent-[#48695B] h-2 bg-[#EFECE6] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-xs text-[#7B8680]">
                <span>En rojo</span>
                <span>Muy sereno</span>
              </div>
            </div>
          </div>

          {/* Note */}
          <div className="space-y-1.5">
            <label htmlFor="daily-note" className="text-sm font-medium text-[#1F2925] block">
              Nota del día
            </label>
            <textarea
              id="daily-note"
              rows={4}
              maxLength={LIMITS.JOURNAL_NOTE_MAX}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="¿Qué fue lo mejor o lo más pesado de tu día? Escríbelo sin filtros ni reclamos..."
              className="w-full px-4 py-3 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B] resize-y"
            />
            <p className="text-xs text-[#7B8680] text-right tabular-nums">
              {note.length} / {LIMITS.JOURNAL_NOTE_MAX}
            </p>
          </div>

          {/* Need Today */}
          <div className="space-y-2">
            <label htmlFor="need-today" className="text-sm font-medium text-[#1F2925] block">
              ¿Qué necesitas de tu pareja hoy? (opcional)
            </label>
            <input
              id="need-today"
              type="text"
              maxLength={LIMITS.NEED_TODAY_MAX}
              value={needToday}
              onChange={(e) => setNeedToday(e.target.value)}
              placeholder="Ej. Que me escuches 10 minutos sin interrumpir"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B]"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {NEED_SUGGESTIONS.slice(0, 4).map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setNeedToday(suggestion)}
                  className="text-xs px-3 py-1.5 min-h-[34px] rounded-lg bg-[#EFECE6] text-[#4A5550] hover:bg-[#E2DFD7] transition-colors cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Gratitude */}
          <div className="space-y-1.5">
            <label htmlFor="daily-gratitude" className="text-sm font-medium text-[#1F2925] block">
              Una cosa pequeña que agradeces hoy (opcional)
            </label>
            <input
              id="daily-gratitude"
              type="text"
              maxLength={LIMITS.GRATITUDE_MAX}
              value={gratitude}
              onChange={(e) => setGratitude(e.target.value)}
              placeholder="Ej. Me gustó el café que preparaste en la mañana"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{saving ? 'Guardando...' : myEntry ? 'Actualizar nota' : 'Guardar nota'}</span>
          </button>
        </form>

        {/* Partner's Voice Card */}
        <aside className="lg:col-span-5 bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-normal text-[#1F2925]">
              Voz de {couple.member2Id ? partnerName : 'tu pareja'}
            </h2>
            <p className="text-xs text-[#7B8680]">{formatShortDate(selectedDate)}</p>
          </div>

          {partnerEntry ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6660] pb-4 border-b border-[#EFECE6]">
                <span className="font-medium text-[#1F2925]">
                  {getMoodMeta(partnerEntry.mood).label}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Energía {partnerEntry.energy}/5</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Paciencia {partnerEntry.patienceLevel}/5</span>
              </div>

              <p className="text-sm sm:text-base text-[#1F2925] leading-relaxed whitespace-pre-wrap">
                {partnerEntry.note}
              </p>

              {partnerEntry.needToday && (
                <div className="pt-3 border-t border-[#EFECE6] space-y-1">
                  <p className="text-xs font-medium text-[#7B8680]">Lo que necesita hoy</p>
                  <p className="text-sm text-[#48695B] font-medium">{partnerEntry.needToday}</p>
                </div>
              )}

              {partnerEntry.gratitude && (
                <div className="pt-3 border-t border-[#EFECE6] space-y-1">
                  <p className="text-xs font-medium text-[#7B8680]">Agradece hoy</p>
                  <p className="text-sm text-[#1F2925]">{partnerEntry.gratitude}</p>
                </div>
              )}

              <div className="pt-4 border-t border-[#EFECE6] space-y-2.5">
                <p className="text-xs font-medium text-[#7B8680]">Responde con empatía</p>
                <div className="grid grid-cols-2 gap-2">
                  {PARTNER_ACKS.map((ack) => {
                    const active = partnerEntry.partnerAck === ack.value;
                    return (
                      <button
                        key={ack.value}
                        type="button"
                        onClick={() => handleReact(partnerEntry, ack.value)}
                        className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#48695B] text-white'
                            : 'bg-[#EFECE6] text-[#1F2925] hover:bg-[#E2DFD7]'
                        }`}
                      >
                        {ack.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center space-y-3">
              <Heart className="w-7 h-7 text-[#C9D8CE] mx-auto" />
              <p className="text-sm text-[#5A6660] max-w-xs mx-auto leading-relaxed">
                {couple.member2Id
                  ? `${partnerName} aún no escribe su nota para esta fecha.`
                  : 'Invita a tu pareja con el código de su espacio para leer su día aquí.'}
              </p>
            </div>
          )}
        </aside>
      </section>

      {/* Recent Shared History */}
      {historyEntries.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="font-display text-xl font-normal text-[#1F2925]">
            Notas recientes del diario
          </h2>
          <div className="divide-y divide-[#E2DFD7] bg-white border border-[#E2DFD7] rounded-2xl">
            {historyEntries.map((entry) => (
              <div
                key={entry.id}
                onClick={() => setSelectedDate(entry.dateKey)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedDate(entry.dateKey);
                }}
                className="p-5 hover:bg-[#F6F5F1]/60 transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B8680]">
                  <span className="font-medium text-[#1F2925]">{entry.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatShortDate(entry.dateKey)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getMoodMeta(entry.mood).label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Paciencia {entry.patienceLevel}/5</span>
                </div>
                <p className="text-sm text-[#4A5550] line-clamp-2 leading-relaxed">{entry.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
