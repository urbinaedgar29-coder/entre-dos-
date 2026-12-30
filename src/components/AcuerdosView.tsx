import { useState } from 'react';
import { Check, Copy, LogOut, Plus, Trash2 } from 'lucide-react';
import {
  AGREEMENT_CATEGORIES,
  APP_IMAGES,
  FIGHT_REDUCTION_IDEAS,
} from '../lib/constants';
import {
  acceptPeaceAgreement,
  createPeaceAgreement,
  deletePeaceAgreement,
  seedStarterAgreements,
  updateCoupleMetadata,
} from '../lib/coupleService';
import type { AgreementCategory, CoupleSpace, PeaceAgreement } from '../lib/types';
import { LIMITS } from '../lib/types';
import type { NotificationPrefs } from '../lib/notifications';
import { NotificationSettingsCard } from './NotificationSettingsCard';
import { PWAInstallButton } from './PWAInstallButton';

interface AcuerdosViewProps {
  uid: string;
  myName: string;
  partnerName: string;
  couple: CoupleSpace;
  agreements: PeaceAgreement[];
  onSignOut: () => void;
  onToast: (message: string) => void;
  notificationPrefs: NotificationPrefs;
  onChangeNotificationPrefs: (next: NotificationPrefs) => void;
}

export function AcuerdosView({
  uid,
  myName,
  partnerName,
  couple,
  agreements,
  onSignOut,
  onToast,
  notificationPrefs,
  onChangeNotificationPrefs,
}: AcuerdosViewProps) {
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [category, setCategory] = useState<AgreementCategory>('discusion');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // Settings
  const [spaceName, setSpaceName] = useState(couple.name);
  const [editMyName, setEditMyName] = useState(myName);
  const [anniversaryDate, setAnniversaryDate] = useState(couple.anniversaryDate);
  const [savingSettings, setSavingSettings] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      onToast('Escribe el título de su acuerdo.');
      return;
    }
    setBusy(true);
    try {
      await createPeaceAgreement({
        coupleId: couple.inviteCode,
        title,
        detail,
        category,
      });
      setTitle('');
      setDetail('');
      onToast('Acuerdo agregado. Tu pareja ya puede confirmarlo.');
    } catch {
      onToast('No se pudo guardar el acuerdo.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSeedStarter() {
    setBusy(true);
    try {
      await seedStarterAgreements(couple.inviteCode);
      onToast('Se cargaron 4 acuerdos sugeridos.');
    } catch {
      onToast('No se pudieron cargar los acuerdos.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAccept(item: PeaceAgreement) {
    try {
      await acceptPeaceAgreement({
        coupleId: couple.inviteCode,
        agreementId: item.id,
        existingAcceptedIds: item.acceptedByIds,
      });
      onToast('Acuerdo confirmado por ambos.');
    } catch {
      onToast('No se pudo confirmar el acuerdo.');
    }
  }

  async function handleDelete(agreementId: string) {
    try {
      await deletePeaceAgreement(couple.inviteCode, agreementId);
      onToast('Acuerdo eliminado.');
    } catch {
      onToast('No se pudo eliminar el acuerdo.');
    }
  }

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(couple.inviteCode);
      setCopied(true);
      onToast('Código de invitación copiado.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast(`Código: ${couple.inviteCode}`);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await updateCoupleMetadata(couple, {
        name: spaceName,
        myName: editMyName,
        anniversaryDate,
      });
      onToast('Ajustes guardados.');
    } catch {
      onToast('No se pudieron guardar los ajustes.');
    } finally {
      setSavingSettings(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-normal tracking-tight text-[#1F2925]">
          Acuerdos de paz y espacio
        </h1>
        <p className="text-sm text-[#5A6660] max-w-2xl">
          Los acuerdos se escriben en calma para recordar cómo cuidarse cuando vuelve una discusión.
        </p>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Agreements List + Form */}
        <div className="lg:col-span-7 space-y-6">
          {agreements.length === 0 ? (
            <div className="bg-white border border-[#E2DFD7] rounded-2xl p-8 space-y-4 text-center">
              <p className="text-sm text-[#5A6660] max-w-md mx-auto leading-relaxed">
                Aún no tienen acuerdos registrados. Pueden empezar con 4 acuerdos recomendados para
                bajar las peleas o crear el primero abajo.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleSeedStarter}
                className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors cursor-pointer"
              >
                Cargar 4 acuerdos sugeridos
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2DFD7] bg-white border border-[#E2DFD7] rounded-2xl">
              {agreements.map((item) => {
                const iAccepted = item.acceptedByIds.includes(uid);
                const bothAccepted = item.acceptedByIds.length >= 2;
                const catLabel =
                  AGREEMENT_CATEGORIES.find((c) => c.value === item.category)?.label ??
                  item.category;

                return (
                  <article key={item.id} className="p-5 sm:p-6 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B8680]">
                          <span>{catLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className={bothAccepted ? 'text-[#48695B] font-medium' : ''}>
                            {bothAccepted
                              ? 'Confirmado por ambos'
                              : iAccepted
                                ? `Esperando confirmación de ${couple.member2Id ? partnerName : 'tu pareja'}`
                                : 'Pendiente de tu confirmación'}
                          </span>
                        </div>
                        <h2 className="font-display text-lg font-medium text-[#1F2925]">
                          {item.title}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Eliminar acuerdo"
                        className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7B8680] hover:text-[#844F48] hover:bg-[#F5ECEA] transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {item.detail && (
                      <p className="text-sm text-[#5A6660] leading-relaxed">{item.detail}</p>
                    )}

                    {!iAccepted && (
                      <button
                        type="button"
                        onClick={() => handleAccept(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-[#48695B] text-white text-xs font-medium hover:bg-[#3B584B] transition-colors cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Estoy de acuerdo</span>
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Create Agreement */}
          <form
            onSubmit={handleAdd}
            className="bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-4"
          >
            <h3 className="font-display text-xl font-normal text-[#1F2925]">
              Proponer un nuevo acuerdo
            </h3>
            <div className="flex flex-wrap gap-2">
              {AGREEMENT_CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    category === cat.value
                      ? 'bg-[#48695B] text-white border-[#48695B]'
                      : 'bg-[#F6F5F1] text-[#5A6660] border-[#E2DFD7]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              maxLength={LIMITS.AGREEMENT_TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Avisar si tuvimos un día pesado antes de llegar"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm"
            />
            <textarea
              rows={2}
              maxLength={LIMITS.AGREEMENT_DETAIL_MAX}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="¿Cómo se ve este acuerdo en la práctica?"
              className="w-full px-4 py-2.5 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm resize-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Guardar acuerdo</span>
            </button>
          </form>
        </div>

        {/* Right column: Ideas + Space Settings */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E2DFD7] rounded-2xl overflow-hidden">
            <div className="h-44 bg-[#EFECE6]">
              {!imgFailed ? (
                <img
                  src={APP_IMAGES.gratitudeNotes}
                  alt="Tarjetas de algodón sobre piedra junto a una rama de olivo"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : null}
            </div>
            <div className="p-6 space-y-4">
              <h2 className="font-display text-xl font-normal text-[#1F2925]">
                Ideas que ayudan a bajar las peleas
              </h2>
              <div className="space-y-3">
                {FIGHT_REDUCTION_IDEAS.map((idea) => (
                  <div key={idea.title} className="space-y-0.5">
                    <p className="text-sm font-medium text-[#1F2925]">{idea.title}</p>
                    <p className="text-xs text-[#5A6660] leading-relaxed">{idea.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Notifications Settings */}
          <NotificationSettingsCard
            prefs={notificationPrefs}
            onChangePrefs={onChangeNotificationPrefs}
            onToast={onToast}
          />

          {/* Couple Settings */}
          <div className="bg-white border border-[#E2DFD7] rounded-2xl p-6 space-y-5">
            <div className="space-y-2">
              <h3 className="font-display text-xl font-normal text-[#1F2925]">
                Datos de su espacio
              </h3>
              <div className="flex items-center justify-between gap-3 py-3 border-y border-[#EFECE6]">
                <div>
                  <p className="text-xs text-[#7B8680]">Código para invitar a tu pareja</p>
                  <p className="text-base font-semibold text-[#1F2925] tabular-nums tracking-wider">
                    {couple.inviteCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#EFECE6] text-[#1F2925] text-xs font-medium hover:bg-[#E2DFD7] cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
              <p className="text-xs text-[#5A6660]">
                {couple.member2Id
                  ? `Conectados en este espacio: ${couple.member1Name} y ${couple.member2Name}.`
                  : `Solo estás tú (${couple.member1Name}) en este código. Tu pareja debe elegir “Tengo un código” al entrar.`}
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="cfg-my-name" className="text-xs font-medium text-[#5A6660]">
                  Tu nombre
                </label>
                <input
                  id="cfg-my-name"
                  type="text"
                  maxLength={LIMITS.DISPLAY_NAME_MAX}
                  value={editMyName}
                  onChange={(e) => setEditMyName(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="cfg-space" className="text-xs font-medium text-[#5A6660]">
                  Nombre del espacio
                </label>
                <input
                  id="cfg-space"
                  type="text"
                  maxLength={LIMITS.COUPLE_NAME_MAX}
                  value={spaceName}
                  onChange={(e) => setSpaceName(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="cfg-date" className="text-xs font-medium text-[#5A6660]">
                  Aniversario
                </label>
                <input
                  id="cfg-date"
                  type="date"
                  value={anniversaryDate}
                  onChange={(e) => setAnniversaryDate(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2DFD7] bg-[#F6F5F1]/60 text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                disabled={savingSettings}
                className="w-full min-h-[44px] rounded-xl bg-[#48695B] text-white text-sm font-medium hover:bg-[#3B584B] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {savingSettings ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </form>

            <div className="pt-2 border-t border-[#EFECE6] space-y-2">
              <p className="text-xs text-[#7B8680]">
                Instala Entre Dos en la pantalla de inicio de tu celular para abrirla como app.
              </p>
              <PWAInstallButton variant="panel" />
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-[#E2DFD7] text-sm text-[#5A6660] hover:text-[#1F2925] hover:bg-[#F6F5F1] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
}
