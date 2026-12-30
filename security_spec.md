# Security Specification — Entre Dos

## 1. Data Invariants
1. **PII Isolation**: User emails live exclusively in `/users/{userId}` where `request.auth.uid == userId`. No email, phone, or address is ever placed in `/couples/{coupleId}` or subcollections.
2. **Closed Membership**: Every `/couples/{coupleId}` document has at most 2 members (`memberIds.size() <= 2`). Only authenticated users with `request.auth.uid in couple.memberIds` can list couples or read/write any subcollection document.
3. **One-Time Partner Join**: An unjoined couple (`member2Id == ''`) may be fetched strictly via exact invite code (`get`), never listed/scraped. Joining sets `member2Id == request.auth.uid` once and appends the UID to `memberIds`. Once full (`member2Id != ''`), nobody else can join or overwrite `member1Id` / `member2Id`.
4. **Author & Tiered Update Integrity**: Journal entries, calm notes, pauses, and agreements always validate `authorId`/`senderId`/`requestedBy`/`createdBy == request.auth.uid` on create and keep that field immutable. Partners can only perform scoped reactions (`partnerAck`), mark calm notes read (`isRead: true`), resolve pauses, or co-accept agreements.
5. **Terminal State Locking**: Once a `PauseSession` reaches `status: 'resuelta'` or `'cancelada'`, no further updates are permitted.
6. **Temporal & Volumetric Integrity**: Every `createdAt`/`updatedAt` strictly matches `request.time`. Every string enforces explicit `.size()` bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **PII Scrape**: User B calls `GET /users/userA` -> `PERMISSION_DENIED`.
2. **Couple Enumeration**: User C calls `LIST /couples` without `where('memberIds', 'array-contains', uid)` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection**: Create `journalEntries` with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
4. **Author Spoofing**: Create `journalEntries` with `authorId: "partnerUid"` while signed in as `userA` -> `PERMISSION_DENIED`.
5. **Timestamp Forgery**: Create `loveNotes` with client `createdAt: "2020-01-01"` instead of `request.time` -> `PERMISSION_DENIED`.
6. **Third-Partner Hijack**: User C updates `/couples/ENTRE-ABC123` when `member2Id` is already filled -> `PERMISSION_DENIED`.
7. **Partner Note Tampering**: Partner B edits `note` text inside Partner A's journal entry -> `PERMISSION_DENIED`.
8. **Terminal Pause Reopen**: Partner A updates a `PauseSession` with `status: 'resuelta'` back to `status: 'activa'` -> `PERMISSION_DENIED`.
9. **Oversized Note Bomb**: Create `journalEntries` with 5,000-character `note` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Create `journalEntries` with 500-character document ID containing spaces/symbols -> `PERMISSION_DENIED`.
11. **Unverified Email Write**: Attempt write with `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
12. **Subcollection Intrusion**: Non-member User C reads `/couples/{coupleId}/loveNotes/{noteId}` -> `PERMISSION_DENIED`.
