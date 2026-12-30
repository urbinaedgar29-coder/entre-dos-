/**
 * Ejemplo listo para usar con Firebase Cloud Functions (v2) + FCM.
 * Copia este archivo en tu carpeta `functions/index.js` al configurar
 * `firebase init functions` en tu computadora.
 *
 * Requisitos:
 * 1. Plan Blaze en Firebase (necesario para Cloud Functions).
 * 2. Guardar el token FCM de cada usuario en Firestore:
 *    /users/{userId}/devices/{tokenId} -> { token, platform: 'android', updatedAt }
 */

const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();

async function sendPushToPartner(coupleId, senderUid, title, body) {
  const db = getFirestore();
  const coupleSnap = await db.doc(`couples/${coupleId}`).get();
  if (!coupleSnap.exists) return;

  const couple = coupleSnap.data();
  const memberIds = Array.isArray(couple.memberIds) ? couple.memberIds : [];
  const partnerId = memberIds.find((id) => id !== senderUid);
  if (!partnerId) return;

  const devicesSnap = await db.collection(`users/${partnerId}/devices`).get();
  const tokens = devicesSnap.docs.map((d) => d.data().token).filter(Boolean);
  if (tokens.length === 0) return;

  await getMessaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    android: {
      priority: 'high',
      notification: {
        channelId: 'entre_dos_calma',
        sound: 'default',
      },
    },
  });
}

exports.notifyPartnerOnCalmNote = onDocumentCreated(
  'couples/{coupleId}/loveNotes/{noteId}',
  async (event) => {
    const data = event.data?.data();
    if (!data) return;
    await sendPushToPartner(
      event.params.coupleId,
      data.senderId,
      `Entre Dos · ${data.senderName || 'Tu pareja'}`,
      data.message || 'Te envió un recordatorio de calma.'
    );
  }
);

exports.notifyPartnerOnPause = onDocumentCreated(
  'couples/{coupleId}/pauses/{pauseId}',
  async (event) => {
    const data = event.data?.data();
    if (!data) return;
    await sendPushToPartner(
      event.params.coupleId,
      data.requestedBy,
      `Pausa de ${data.durationMinutes || 20} min`,
      data.reason || `${data.requestedByName || 'Tu pareja'} pidió unos minutos para respirar.`
    );
  }
);

exports.notifyPartnerOnJournal = onDocumentCreated(
  'couples/{coupleId}/journalEntries/{entryId}',
  async (event) => {
    const data = event.data?.data();
    if (!data) return;
    const preview = (data.note || '').slice(0, 100);
    await sendPushToPartner(
      event.params.coupleId,
      data.authorId,
      `${data.authorName || 'Tu pareja'} escribió en el diario`,
      preview || 'Ya compartió cómo se sintió hoy.'
    );
  }
);
