import { useState } from 'react';
import { ArrowRight, Check, Copy, Send, Trash2 } from 'lucide-react';
import {
  CALM_CATEGORIES,
  CALM_TEMPLATES,
  PHRASE_TRANSLATIONS,
} from '../lib/constants';
import { deleteCalmNote, markCalmNoteRead, sendCalmNote } from '../lib/coupleService';
import type { CalmCategory, CalmNote, CoupleSpace } from '../lib/types';
import { formatTimestampTime, LIMITS } from '../lib/types';

interface MensajesViewProps {
  uid: string;
  myName: string;
  couple: CoupleSpace;
  calmNotes: CalmNote[];
  onToast: (message: string) => void;
}

export function MensajesView({
  uid,
  myName,
  couple,
  calmNotes,
  onToast,
}: MensajesViewProps) {
  const [tab, setTab] = useState<'notas' | 'traductor'>('notas');
  const [category, setCategory] = useState<CalmCategory>('paciencia');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  // Custom NVC sentence builder state
  const [obs, setObs] = useState('');
  const [feeling, setFeeling] = useState('abrumado');
  const [need, setNeed] = useState('');
  const [request, setRequest] = useState('');

  const builtSentence =
    obs.trim() || need.trim() || request.trim()
      ? `Cuando ${obs.trim() || 'pasa esta situación'}, yo me siento ${feeling}. Necesito ${
          need.trim() || 'sentirme escuchado'
        }. ¿Podríamos ${request.trim() || 'hablarlo con calma en un rato'}?`
      : '';

  const partnerJoined = Boolean(couple.member2Id);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) {
      onToast('Elige una plantilla o escribe un mensaje.');
      return;
    }
    setSending(true);
    try {
      await sendCalmNote({
        coupleId: couple.inviteCode,
        senderName: myName,
        category,
        message,
      });
      setMessage('');
      onToast(
        partnerJoined
          ? 'Mensajito enviado con calma.'
          : `Guardado. Recuerda que tu pareja aún no se une con el código ${couple.inviteCode}.`
      );
    } catch {
      onToast('No se pudo enviar el mensaje.');
    } finally {
      setSending(false);
    }
  }

  async function handleSendQuick(text: string, cat: CalmCategory = 'calma') {
    setSending(true);
    try {
      await sendCalmNote({
        coupleId: couple.inviteCode,
        senderName: myName,
        category: cat,
        message: text,
      });
      onToast('Frase enviada como nota de calma.');
    } catch {
      onToast('No se pudo enviar la frase.');
    } finally {
      setSending(false);
    }
  }

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      onToast('Frase copiada.');
    } catch {
      onToast('Selecciona la frase para copiarla.');
    }
  }

  async function handleMarkRead(noteId: string) {
    try {
      await markCalmNoteRead(couple.inviteCode, noteId);
    } catch {
      onToast('No se pudo marcar como leído.');
    }
  }

  async function handleDelete(noteId: string) {
    try {
      await deleteCalmNote(couple.inviteCode, noteId);
      onToast('Nota eliminada.');
    } catch {
      onToast('No se pudo eliminar la nota.');
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-normal tracking-tight text-[#1F2925]">
            Mensajes y traductor
          </h1>
          <p className="text-sm text-[#5A6660]">
            Recordatorios breves de paciencia o ayuda para cambiar un reclamo por una frase que sí
            acerca.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFECE6] rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('notas')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'notas' ? 'bg-white text-[#1F2925] shadow-sm' : 'text-[#5A6660]'
            }`}
          >
            Notas de calma
          </button>
          <button
            type="button"
            onClick={() => setTab('traductor')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'traductor' ? 'bg-white text-[#1F2925] shadow-sm' : 'text-[#5A6660]'
            }`}
          >
            Traductor de frases
          </button>
        </div>
      </div>

      {tab === 'notas' ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSend}
            className="lg:col-span-6 bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-7 space-y-5"
          >
            <h2 className="font-display text-xl font-normal text-[#1F2925]">
              Enviar un recordatorio
            </h2>

            <div className="flex flex-wrap gap-2">
              {CALM_CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    category === cat.value
                      ? 'bg-[#48695B] text-white border-[#48695B]'
                      : 'bg-[#F6F5F1] text-[#5A6660] border-[#E2DFD7] hover:bg-[#EFECE6]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <p className="text-xs text-[#7B8680]">Ideas listas para usar:</p>
              <div className="space-y-2">
                {CALM_TEMPLATES[category].map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => setMessage(tpl)}
                    className="w-full text-left px-4 py-3 rounded-xl bg-[#F6F5F1] hover:bg-[#E8EFEA] text-sm text-[#1F2925] transition-colors cursor-pointer"
                  >
                    “{tpl}”
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="calm-msg" className="text-sm font-medium text-[#1F2925] block">
                Tu mensaje
              </label>
              <textarea
                id="calm-msg"
                rows={3}
                maxLength={LIMITS.CALM_NOTE_MAX}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Escribe algo suave para recordar que están en el mismo equipo..."
                className="w-full px-4 py-3 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm text-[#1F2925] focus:outline-none focus:ring-2 focus:ring-[#48695B]/30 focus:border-[#48695B] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Enviando...' : 'Enviar mensajito'}</span>
            </button>
            {!partnerJoined && (
              <p className="text-xs text-[#844F48] bg-[#F5ECEA] border border-[#E2CBC7] rounded-xl px-3.5 py-2.5 leading-relaxed">
                Tu pareja aún no está unida a este espacio ({couple.inviteCode}). Para que le
                aparezca aquí, debe entrar con “Tengo un código”.
              </p>
            )}
          </form>

          <div className="lg:col-span-6 space-y-3">
            <h2 className="font-display text-xl font-normal text-[#1F2925]">
              Buzón compartido
            </h2>
            {calmNotes.length === 0 ? (
              <div className="bg-white border border-[#E2DFD7] rounded-2xl p-8 text-center text-sm text-[#5A6660]">
                Todavía no hay mensajitos aquí. Envía el primero para recordar la calma y el cariño.
              </div>
            ) : (
              <div className="divide-y divide-[#E2DFD7] bg-white border border-[#E2DFD7] rounded-2xl">
                {calmNotes.map((note) => {
                  const isMine = note.senderId === uid;
                  return (
                    <div key={note.id} className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B8680]">
                          <span className="font-medium text-[#1F2925]">
                            {isMine ? 'Enviaste' : note.senderName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {note.category.charAt(0).toUpperCase() + note.category.slice(1)}
                          </span>
                          {note.createdAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {formatTimestampTime(note.createdAt)}
                              </span>
                            </>
                          )}
                          {!isMine && !note.isRead && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#48695B] font-medium">Nuevo</span>
                            </>
                          )}
                        </div>
                        {isMine && (
                          <button
                            type="button"
                            onClick={() => handleDelete(note.id)}
                            aria-label="Eliminar nota"
                            className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7B8680] hover:text-[#844F48] hover:bg-[#F5ECEA] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <p className="text-sm sm:text-base text-[#1F2925] leading-relaxed">
                        “{note.message}”
                      </p>

                      {!isMine && !note.isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(note.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#48695B] hover:underline min-h-[32px] cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Marcar como leído</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ) : (
        <div className="space-y-8">
          {/* Interactive Builder */}
          <section className="bg-white border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-normal text-[#1F2925]">
                Arma tu frase en calma
              </h2>
              <p className="text-sm text-[#5A6660]">
                Hablar en primera persona reduce el enojo porque evita que tu pareja sienta un
                ataque.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="nvc-obs" className="text-xs font-medium text-[#5A6660]">
                  1. ¿Qué pasó? (sin juzgar)
                </label>
                <input
                  id="nvc-obs"
                  type="text"
                  value={obs}
                  onChange={(e) => setObs(e.target.value)}
                  placeholder="Ej. llegamos tarde sin avisar"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="nvc-feel" className="text-xs font-medium text-[#5A6660]">
                  2. Yo me siento...
                </label>
                <select
                  id="nvc-feel"
                  value={feeling}
                  onChange={(e) => setFeeling(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm"
                >
                  <option value="abrumado">abrumado</option>
                  <option value="preocupado">preocupado</option>
                  <option value="triste">triste</option>
                  <option value="frustrado">frustrado</option>
                  <option value="solo">solo</option>
                  <option value="cansado">cansado</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="nvc-need" className="text-xs font-medium text-[#5A6660]">
                  3. Necesito...
                </label>
                <input
                  id="nvc-need"
                  type="text"
                  value={need}
                  onChange={(e) => setNeed(e.target.value)}
                  placeholder="Ej. sentir que nos cuidamos el tiempo"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="nvc-req" className="text-xs font-medium text-[#5A6660]">
                  4. ¿Podríamos...?
                </label>
                <input
                  id="nvc-req"
                  type="text"
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                  placeholder="Ej. mandarnos un mensaje rápido si nos retrasamos"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm"
                />
              </div>
            </div>

            {builtSentence && (
              <div className="bg-[#E8EFEA] border border-[#C9D8CE] rounded-xl p-5 space-y-4">
                <p className="text-sm sm:text-base text-[#1F2925] leading-relaxed">
                  “{builtSentence}”
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleCopy(builtSentence)}
                    className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-white text-[#1F2925] text-xs font-medium hover:bg-[#F6F5F1] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar frase</span>
                  </button>
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => handleSendQuick(builtSentence, 'calma')}
                    className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#48695B] text-white text-xs font-medium hover:bg-[#3B584B] cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar a mi pareja</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Common Heated -> Calm Table */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-normal text-[#1F2925]">
              De reclamo a conversación tranquila
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {PHRASE_TRANSLATIONS.map((item) => (
                <article
                  key={item.heated}
                  className="bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <p className="text-xs text-[#7B8680]">{item.category}</p>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#844F48]">En lugar de decir</p>
                      <p className="text-sm text-[#5A6660] line-through decoration-[#C9A8A3]">
                        “{item.heated}”
                      </p>
                    </div>
                    <div className="flex items-start gap-2 pt-1">
                      <ArrowRight className="w-4 h-4 text-[#48695B] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-[#48695B]">Prueba decir</p>
                        <p className="text-sm text-[#1F2925] leading-relaxed font-medium">
                          “{item.calm}”
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-[#7B8680] leading-relaxed">{item.whyHurts}</p>
                  </div>

                  <div className="flex items-center gap-3 pt-2 border-t border-[#EFECE6]">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.calm)}
                      className="text-xs font-medium text-[#5A6660] hover:text-[#1F2925] min-h-[36px] cursor-pointer"
                    >
                      Copiar
                    </button>
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => handleSendQuick(item.calm, 'calma')}
                      className="text-xs font-medium text-[#48695B] hover:underline min-h-[36px] cursor-pointer"
                    >
                      Enviar como nota
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
