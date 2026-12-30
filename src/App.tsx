import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { AcuerdosView } from './components/AcuerdosView';
import { CoupleOnboarding, SignInView } from './components/AuthGate';
import { DiarioView } from './components/DiarioView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HoyView } from './components/HoyView';
import { Layout } from './components/Layout';
import { MensajesView } from './components/MensajesView';
import { PausaView } from './components/PausaView';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ensureUserProfile } from './lib/coupleService';
import {
  checkAndSendScheduledReminder,
  loadNotificationPrefs,
  saveNotificationPrefs,
  showSystemNotification,
  type NotificationPrefs,
} from './lib/notifications';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import type {
  AppView,
  CalmNote,
  CoupleSpace,
  JournalEntry,
  PauseSession,
  PeaceAgreement,
  UserProfile,
} from './lib/types';

function AppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [coupleId, setCoupleId] = useState('');

  const [couple, setCouple] = useState<CoupleSpace | null>(null);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [calmNotes, setCalmNotes] = useState<CalmNote[]>([]);
  const [pauses, setPauses] = useState<PauseSession[]>([]);
  const [agreements, setAgreements] = useState<PeaceAgreement[]>([]);

  const [activeView, setActiveView] = useState<AppView>('hoy');
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef<number | null>(null);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(() =>
    loadNotificationPrefs()
  );

  const prefsRef = useRef<NotificationPrefs>(notificationPrefs);
  const seenEntryIdsRef = useRef<Set<string>>(new Set());
  const seenNoteIdsRef = useRef<Set<string>>(new Set());
  const seenPauseIdsRef = useRef<Set<string>>(new Set());
  const entriesLoadedRef = useRef(false);
  const notesLoadedRef = useRef(false);
  const pausesLoadedRef = useRef(false);

  useEffect(() => {
    prefsRef.current = notificationPrefs;
    saveNotificationPrefs(notificationPrefs);
  }, [notificationPrefs]);

  // Scheduled patience reminder check while app is open/active
  useEffect(() => {
    if (!notificationPrefs.enabled || !user || !coupleId) return;
    const runCheck = () => {
      void checkAndSendScheduledReminder(prefsRef.current).then((res) => {
        if (res.sent && res.message) {
          showToast(`Recordatorio: ${res.message}`);
        }
      });
    };
    runCheck();
    const intervalId = window.setInterval(runCheck, 30000);
    return () => window.clearInterval(intervalId);
  }, [notificationPrefs.enabled, notificationPrefs.dailyTime, notificationPrefs.frequency, user, coupleId]);

  function showToast(msg: string) {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(''), 3200);
  }

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setProfile(null);
        setCoupleId('');
        setCouple(null);
        setEntries([]);
        setCalmNotes([]);
        setPauses([]);
        setAgreements([]);
      }
    });
    return () => {
      unsub();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Load private user profile once authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    setProfileLoading(true);
    ensureUserProfile()
      .then((prof) => {
        if (cancelled) return;
        setProfile(prof);
        setCoupleId(prof.coupleId || '');
      })
      .catch(() => {
        if (!cancelled) {
          showToast('No se pudo cargar tu perfil. Intenta recargar la página.');
        }
      })
      .finally(() => {
        if (!cancelled) setProfileLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Live Firestore subscriptions scoped strictly to active couple space
  useEffect(() => {
    if (!authReady || !user || !coupleId) return;

    const couplePath = `couples/${coupleId}`;
    const unsubCouple = onSnapshot(
      doc(db, 'couples', coupleId),
      (snap) => {
        if (snap.exists()) {
          setCouple(snap.data() as CoupleSpace);
        } else {
          setCouple(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, couplePath);
      }
    );

    entriesLoadedRef.current = false;
    notesLoadedRef.current = false;
    pausesLoadedRef.current = false;
    seenEntryIdsRef.current.clear();
    seenNoteIdsRef.current.clear();
    seenPauseIdsRef.current.clear();

    const entriesPath = `couples/${coupleId}/journalEntries`;
    const unsubEntries = onSnapshot(
      query(
        collection(db, 'couples', coupleId, 'journalEntries'),
        orderBy('dateKey', 'desc'),
        limit(60)
      ),
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<JournalEntry, 'id'>),
        }));
        if (entriesLoadedRef.current) {
          for (const entry of docs) {
            if (!seenEntryIdsRef.current.has(entry.id) && entry.authorId !== user.uid) {
              showToast(`${entry.authorName} escribió su nota de hoy en el diario.`);
              if (prefsRef.current.enabled && prefsRef.current.notifyPartnerJournal) {
                void showSystemNotification({
                  title: `Entre Dos · ${entry.authorName}`,
                  body: `Escribió cómo se sintió hoy: “${entry.note.slice(0, 90)}”`,
                  tag: `entry-${entry.id}`,
                });
              }
            }
          }
        }
        seenEntryIdsRef.current = new Set(docs.map((d) => d.id));
        entriesLoadedRef.current = true;
        setEntries(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, entriesPath);
      }
    );

    const notesPath = `couples/${coupleId}/loveNotes`;
    const unsubNotes = onSnapshot(
      query(
        collection(db, 'couples', coupleId, 'loveNotes'),
        orderBy('createdAt', 'desc'),
        limit(50)
      ),
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CalmNote, 'id'>),
        }));
        const unreadFromPartner = docs.filter((n) => n.senderId !== user.uid && !n.isRead);
        if (notesLoadedRef.current) {
          for (const note of unreadFromPartner) {
            if (!seenNoteIdsRef.current.has(note.id)) {
              showToast(`Nuevo mensaje de ${note.senderName}: “${note.message.slice(0, 60)}”`);
              if (prefsRef.current.enabled && prefsRef.current.notifyPartnerNotes) {
                void showSystemNotification({
                  title: `Entre Dos · Mensaje de ${note.senderName}`,
                  body: note.message,
                  tag: `note-${note.id}`,
                });
              }
            }
          }
        } else if (unreadFromPartner.length > 0) {
          try {
            const key = 'entre_dos_session_notified_notes';
            const notified = new Set<string>(JSON.parse(window.sessionStorage.getItem(key) || '[]'));
            const latest = unreadFromPartner[0];
            if (!notified.has(latest.id)) {
              notified.add(latest.id);
              window.sessionStorage.setItem(key, JSON.stringify(Array.from(notified)));
              showToast(
                unreadFromPartner.length === 1
                  ? `Tienes 1 mensaje sin leer de ${latest.senderName}.`
                  : `Tienes ${unreadFromPartner.length} mensajes sin leer de ${latest.senderName}.`
              );
              if (prefsRef.current.enabled && prefsRef.current.notifyPartnerNotes) {
                void showSystemNotification({
                  title: `Entre Dos · Mensaje de ${latest.senderName}`,
                  body: latest.message,
                  tag: `note-${latest.id}`,
                });
              }
            }
          } catch {
            // Ignore sessionStorage errors
          }
        }
        seenNoteIdsRef.current = new Set(docs.map((d) => d.id));
        notesLoadedRef.current = true;
        setCalmNotes(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, notesPath);
      }
    );

    const pausesPath = `couples/${coupleId}/pauses`;
    const unsubPauses = onSnapshot(
      query(
        collection(db, 'couples', coupleId, 'pauses'),
        orderBy('createdAt', 'desc'),
        limit(30)
      ),
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PauseSession, 'id'>),
        }));
        if (pausesLoadedRef.current) {
          for (const p of docs) {
            if (!seenPauseIdsRef.current.has(p.id) && p.requestedBy !== user.uid && p.status === 'activa') {
              showToast(`${p.requestedByName} pidió una pausa tranquila de ${p.durationMinutes} min.`);
              if (prefsRef.current.enabled && prefsRef.current.notifyPartnerPause) {
                void showSystemNotification({
                  title: `Entre Dos · Pausa de ${p.durationMinutes} min`,
                  body: p.reason || `${p.requestedByName} pidió unos minutos para respirar y volver con calma.`,
                  tag: `pause-${p.id}`,
                });
              }
            }
          }
        }
        seenPauseIdsRef.current = new Set(docs.map((d) => d.id));
        pausesLoadedRef.current = true;
        setPauses(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, pausesPath);
      }
    );

    const agreementsPath = `couples/${coupleId}/agreements`;
    const unsubAgreements = onSnapshot(
      query(
        collection(db, 'couples', coupleId, 'agreements'),
        orderBy('createdAt', 'desc'),
        limit(40)
      ),
      (snap) => {
        setAgreements(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PeaceAgreement, 'id'>),
          }))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, agreementsPath);
      }
    );

    return () => {
      unsubCouple();
      unsubEntries();
      unsubNotes();
      unsubPauses();
      unsubAgreements();
    };
  }, [authReady, user, coupleId]);

  async function handleSignIn() {
    setAuthError('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('No pudimos iniciar sesión con Google. Intenta de nuevo.');
      }
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSignOut() {
    try {
      await signOut(auth);
      setActiveView('hoy');
    } catch {
      showToast('No se pudo cerrar la sesión.');
    }
  }

  if (!authReady || (user && profileLoading)) {
    return (
      <div className="min-h-screen bg-[#F6F5F1] flex items-center justify-center p-6">
        <p className="font-display text-xl text-[#48695B]">Preparando Entre Dos...</p>
      </div>
    );
  }

  if (!user) {
    return <SignInView onSignIn={handleSignIn} loading={authLoading} error={authError} />;
  }

  if (!coupleId) {
    return (
      <CoupleOnboarding
        defaultName={profile?.displayName || user.displayName?.split(' ')[0] || ''}
        onComplete={(code) => {
          setCoupleId(code);
          setActiveView('hoy');
        }}
        onSignOut={handleSignOut}
      />
    );
  }

  if (!couple) {
    return (
      <div className="min-h-screen bg-[#F6F5F1] flex items-center justify-center p-6">
        <p className="font-display text-xl text-[#48695B]">Abriendo su espacio compartido...</p>
      </div>
    );
  }

  const isMember1 = couple.member1Id === user.uid;
  const myName = isMember1
    ? couple.member1Name
    : couple.member2Name || profile?.displayName || 'Yo';
  const partnerName = isMember1
    ? couple.member2Name || 'Tu pareja'
    : couple.member1Name || 'Tu pareja';

  const unreadCount = calmNotes.filter((n) => n.senderId !== user.uid && !n.isRead).length;
  const activePause = pauses.find((p) => p.status === 'activa') ?? null;

  return (
    <Layout
      activeView={activeView}
      onNavigate={setActiveView}
      unreadCount={unreadCount}
      hasActivePause={Boolean(activePause)}
    >
      {activeView === 'hoy' && (
        <HoyView
          uid={user.uid}
          myName={myName}
          partnerName={partnerName}
          couple={couple}
          entries={entries}
          calmNotes={calmNotes}
          pauses={pauses}
          agreements={agreements}
          activePause={activePause}
          onNavigate={setActiveView}
          onToast={showToast}
          notificationPrefs={notificationPrefs}
          onChangeNotificationPrefs={setNotificationPrefs}
        />
      )}

      {activeView === 'diario' && (
        <DiarioView
          uid={user.uid}
          myName={myName}
          partnerName={partnerName}
          couple={couple}
          entries={entries}
          onToast={showToast}
        />
      )}

      {activeView === 'pausa' && (
        <PausaView
          myName={myName}
          couple={couple}
          pauses={pauses}
          activePause={activePause}
          onToast={showToast}
        />
      )}

      {activeView === 'mensajes' && (
        <MensajesView
          uid={user.uid}
          myName={myName}
          couple={couple}
          calmNotes={calmNotes}
          onToast={showToast}
        />
      )}

      {activeView === 'acuerdos' && (
        <AcuerdosView
          uid={user.uid}
          myName={myName}
          partnerName={partnerName}
          couple={couple}
          agreements={agreements}
          onSignOut={handleSignOut}
          onToast={showToast}
          notificationPrefs={notificationPrefs}
          onChangeNotificationPrefs={setNotificationPrefs}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#1F2925] text-white text-sm font-medium shadow-lg max-w-[90vw] text-center"
        >
          {toastMessage}
        </div>
      )}

      <OfflineIndicator />
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
