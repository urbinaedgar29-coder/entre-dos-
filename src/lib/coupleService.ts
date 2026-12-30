import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { STARTER_AGREEMENTS } from './constants';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type {
  AgreementCategory,
  CalmCategory,
  CoupleSpace,
  MoodType,
  PartnerAckType,
  UserProfile,
} from './types';
import { COUPLE_ID_REGEX, DATE_KEY_REGEX, LIMITS } from './types';

function clampText(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function clampInt(value: number, min: number, max: number): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export function generateInviteCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < bytes.length; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `ENTRE-${suffix}`;
}

export async function ensureUserProfile(): Promise<UserProfile> {
  const user = auth.currentUser;
  if (!user) throw new Error('Debes iniciar sesión para continuar.');
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const rawName = user.displayName?.trim() || user.email?.split('@')[0] || 'Yo';
    const displayName = clampText(rawName, LIMITS.DISPLAY_NAME_MAX) || 'Yo';
    const email = clampText(user.email || '', 160);
    const payload = {
      ownerId: user.uid,
      displayName,
      email,
      coupleId: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return created.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createCoupleSpace(params: {
  spaceName: string;
  myName: string;
  anniversaryDate: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Debes iniciar sesión para continuar.');

  const inviteCode = generateInviteCode();
  const safeSpaceName = clampText(params.spaceName, LIMITS.COUPLE_NAME_MAX) || 'Nuestro Espacio';
  const safeMyName = clampText(params.myName, LIMITS.DISPLAY_NAME_MAX) || 'Yo';
  const safeAnniversary = DATE_KEY_REGEX.test(params.anniversaryDate.trim())
    ? params.anniversaryDate.trim()
    : '';

  const couplePath = `couples/${inviteCode}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'couples', inviteCode), {
      inviteCode,
      name: safeSpaceName,
      ownerId: user.uid,
      member1Id: user.uid,
      member1Name: safeMyName,
      member2Id: '',
      member2Name: '',
      memberIds: [user.uid],
      anniversaryDate: safeAnniversary,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', user.uid), {
      displayName: safeMyName,
      coupleId: inviteCode,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return inviteCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, couplePath);
  }
}

export async function joinCoupleSpace(params: {
  inviteCode: string;
  myName: string;
}): Promise<{ ok: boolean; error?: string; coupleId?: string }> {
  const user = auth.currentUser;
  if (!user) return { ok: false, error: 'Debes iniciar sesión para continuar.' };

  const code = params.inviteCode.trim().toUpperCase();
  if (!COUPLE_ID_REGEX.test(code)) {
    return {
      ok: false,
      error: 'El código no tiene un formato válido (ejemplo: ENTRE-8F2K9P).',
    };
  }

  const safeMyName = clampText(params.myName, LIMITS.DISPLAY_NAME_MAX) || 'Pareja';
  const couplePath = `couples/${code}`;

  try {
    const ref = doc(db, 'couples', code);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return { ok: false, error: 'No encontramos un espacio con ese código. Revisa las letras.' };
    }
    const data = snap.data() as CoupleSpace;
    if (data.memberIds.includes(user.uid)) {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: safeMyName,
        coupleId: code,
        updatedAt: serverTimestamp(),
      });
      return { ok: true, coupleId: code };
    }
    if (data.member2Id && data.member2Id !== '') {
      return { ok: false, error: 'Este espacio ya está vinculado con dos personas.' };
    }

    const batch = writeBatch(db);
    batch.update(ref, {
      member2Id: user.uid,
      member2Name: safeMyName,
      memberIds: [data.member1Id, user.uid],
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', user.uid), {
      displayName: safeMyName,
      coupleId: code,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { ok: true, coupleId: code };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('permission')) {
      return {
        ok: false,
        error: 'No se pudo acceder a ese código. Verifica que esté bien escrito y siga disponible.',
      };
    }
    handleFirestoreError(error, OperationType.UPDATE, couplePath);
  }
}

export async function updateCoupleMetadata(
  couple: CoupleSpace,
  updates: { name?: string; anniversaryDate?: string; myName?: string }
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `couples/${couple.inviteCode}`;
  const isMember1 = couple.member1Id === user.uid;
  const safeName = clampText(updates.name ?? couple.name, LIMITS.COUPLE_NAME_MAX) || couple.name;
  const safeAnniversary =
    updates.anniversaryDate !== undefined
      ? DATE_KEY_REGEX.test(updates.anniversaryDate)
        ? updates.anniversaryDate
        : ''
      : couple.anniversaryDate;
  const safeMyName =
    updates.myName !== undefined
      ? clampText(updates.myName, LIMITS.DISPLAY_NAME_MAX) ||
        (isMember1 ? couple.member1Name : couple.member2Name)
      : isMember1
        ? couple.member1Name
        : couple.member2Name;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'couples', couple.inviteCode), {
      name: safeName,
      anniversaryDate: safeAnniversary,
      ...(isMember1 ? { member1Name: safeMyName } : { member2Name: safeMyName }),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', user.uid), {
      displayName: safeMyName,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveJournalEntry(params: {
  coupleId: string;
  existingEntryId?: string;
  authorName: string;
  dateKey: string;
  mood: MoodType;
  energy: number;
  patienceLevel: number;
  needToday: string;
  note: string;
  gratitude: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;

  const safeNote = clampText(params.note, LIMITS.JOURNAL_NOTE_MAX);
  if (!safeNote) throw new Error('Escribe una breve nota de cómo te sentiste hoy.');

  const safeAuthor = clampText(params.authorName, LIMITS.DISPLAY_NAME_MAX) || 'Yo';
  const safeNeed = clampText(params.needToday, LIMITS.NEED_TODAY_MAX);
  const safeGratitude = clampText(params.gratitude, LIMITS.GRATITUDE_MAX);
  const safeEnergy = clampInt(params.energy, 1, 5);
  const safePatience = clampInt(params.patienceLevel, 1, 5);

  const entryId = params.existingEntryId || `${params.dateKey}_${user.uid}`;
  const path = `couples/${params.coupleId}/journalEntries/${entryId}`;

  try {
    if (params.existingEntryId) {
      await updateDoc(doc(db, 'couples', params.coupleId, 'journalEntries', entryId), {
        authorName: safeAuthor,
        mood: params.mood,
        energy: safeEnergy,
        patienceLevel: safePatience,
        needToday: safeNeed,
        note: safeNote,
        gratitude: safeGratitude,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'couples', params.coupleId, 'journalEntries', entryId), {
        authorId: user.uid,
        authorName: safeAuthor,
        dateKey: params.dateKey,
        mood: params.mood,
        energy: safeEnergy,
        patienceLevel: safePatience,
        needToday: safeNeed,
        note: safeNote,
        gratitude: safeGratitude,
        partnerAck: '',
        partnerAckBy: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      params.existingEntryId ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function reactToPartnerEntry(params: {
  coupleId: string;
  entryId: string;
  ack: Exclude<PartnerAckType, ''>;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `couples/${params.coupleId}/journalEntries/${params.entryId}`;
  try {
    await updateDoc(doc(db, 'couples', params.coupleId, 'journalEntries', params.entryId), {
      partnerAck: params.ack,
      partnerAckBy: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function sendCalmNote(params: {
  coupleId: string;
  senderName: string;
  category: CalmCategory;
  message: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const safeMessage = clampText(params.message, LIMITS.CALM_NOTE_MAX);
  if (!safeMessage) throw new Error('Escribe un mensaje antes de enviarlo.');
  const safeSender = clampText(params.senderName, LIMITS.DISPLAY_NAME_MAX) || 'Yo';
  const path = `couples/${params.coupleId}/loveNotes`;
  try {
    await addDoc(collection(db, 'couples', params.coupleId, 'loveNotes'), {
      senderId: user.uid,
      senderName: safeSender,
      category: params.category,
      message: safeMessage,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markCalmNoteRead(coupleId: string, noteId: string): Promise<void> {
  const path = `couples/${coupleId}/loveNotes/${noteId}`;
  try {
    await updateDoc(doc(db, 'couples', coupleId, 'loveNotes', noteId), {
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCalmNote(coupleId: string, noteId: string): Promise<void> {
  const path = `couples/${coupleId}/loveNotes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'couples', coupleId, 'loveNotes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function startPauseSession(params: {
  coupleId: string;
  requestedByName: string;
  reason: string;
  durationMinutes: number;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const durationMinutes = clampInt(params.durationMinutes, 5, 60);
  const safeReason = clampText(params.reason, LIMITS.PAUSE_REASON_MAX);
  const safeName = clampText(params.requestedByName, LIMITS.DISPLAY_NAME_MAX) || 'Yo';
  const endsAtMs = Date.now() + durationMinutes * 60 * 1000;
  const path = `couples/${params.coupleId}/pauses`;
  try {
    await addDoc(collection(db, 'couples', params.coupleId, 'pauses'), {
      requestedBy: user.uid,
      requestedByName: safeName,
      reason: safeReason,
      durationMinutes,
      endsAtMs,
      status: 'activa',
      resolutionNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function closePauseSession(params: {
  coupleId: string;
  pauseId: string;
  status: 'resuelta' | 'cancelada';
  resolutionNote: string;
}): Promise<void> {
  const path = `couples/${params.coupleId}/pauses/${params.pauseId}`;
  try {
    await updateDoc(doc(db, 'couples', params.coupleId, 'pauses', params.pauseId), {
      status: params.status,
      resolutionNote: clampText(params.resolutionNote, LIMITS.PAUSE_RESOLUTION_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createPeaceAgreement(params: {
  coupleId: string;
  title: string;
  detail: string;
  category: AgreementCategory;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const safeTitle = clampText(params.title, LIMITS.AGREEMENT_TITLE_MAX);
  if (!safeTitle) throw new Error('Escribe un título breve para el acuerdo.');
  const safeDetail = clampText(params.detail, LIMITS.AGREEMENT_DETAIL_MAX);
  const path = `couples/${params.coupleId}/agreements`;
  try {
    await addDoc(collection(db, 'couples', params.coupleId, 'agreements'), {
      createdBy: user.uid,
      title: safeTitle,
      detail: safeDetail,
      category: params.category,
      acceptedByIds: [user.uid],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function acceptPeaceAgreement(params: {
  coupleId: string;
  agreementId: string;
  existingAcceptedIds: string[];
}): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  if (params.existingAcceptedIds.includes(user.uid)) return;
  if (params.existingAcceptedIds.length >= 2) return;
  const path = `couples/${params.coupleId}/agreements/${params.agreementId}`;
  try {
    await updateDoc(doc(db, 'couples', params.coupleId, 'agreements', params.agreementId), {
      acceptedByIds: [...params.existingAcceptedIds, user.uid],
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePeaceAgreement(coupleId: string, agreementId: string): Promise<void> {
  const path = `couples/${coupleId}/agreements/${agreementId}`;
  try {
    await deleteDoc(doc(db, 'couples', coupleId, 'agreements', agreementId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterAgreements(coupleId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `couples/${coupleId}/agreements`;
  try {
    const batch = writeBatch(db);
    for (const item of STARTER_AGREEMENTS) {
      const ref = doc(collection(db, 'couples', coupleId, 'agreements'));
      batch.set(ref, {
        createdBy: user.uid,
        title: clampText(item.title, LIMITS.AGREEMENT_TITLE_MAX),
        detail: clampText(item.detail, LIMITS.AGREEMENT_DETAIL_MAX),
        category: item.category,
        acceptedByIds: [user.uid],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
