import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { adminDb, serverTimestamp, FieldValue } from '../shared/firebase';
import {
  FUNCTIONS_REGION,
  ok,
  requireAuth,
  requireNotSuspended,
  requireElectionOwnerOrAdmin,
  isSuperAdmin,
} from '../shared/auth';
import {
  assertEnum,
  assertIntRange,
  assertIsoDate,
  assertString,
  assertValidId,
  optionalString,
} from '../shared/validation';
import { writeAuditLog } from '../shared/audit';

const CATEGORIES = ['campus', 'workplace', 'community', 'association', 'nonprofit', 'other'] as const;
const VISIBILITIES = ['public', 'private', 'invite_only'] as const;
const RESULTS_VISIBILITIES = ['after_close', 'live', 'admin_only'] as const;
const SELECTION_MODES = ['single', 'multiple'] as const;

export const createElection = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  await requireNotSuspended(uid);
  const data = (request.data ?? {}) as Record<string, unknown>;

  const title = assertString(data.title, 'title', 3, 120);
  const shortDescription = optionalString(data.shortDescription, 'shortDescription', 240) ?? '';
  const description = assertString(data.description, 'description', 1, 2000);
  const organization = assertString(data.organization, 'organization', 1, 120);
  const category = assertEnum(data.category ?? 'other', 'category', CATEGORIES);
  const visibility = assertEnum(data.visibility ?? 'public', 'visibility', VISIBILITIES);
  const resultsVisibility = assertEnum(
    data.resultsVisibility ?? 'after_close',
    'resultsVisibility',
    RESULTS_VISIBILITIES
  );
  const selectionMode = assertEnum(data.selectionMode ?? 'single', 'selectionMode', SELECTION_MODES);
  const maxSelections =
    selectionMode === 'single'
      ? 1
      : assertIntRange(data.maxSelections ?? 2, 'maxSelections', 1, 20);
  const rules = optionalString(data.rules, 'rules', 2000) ?? '';
  const startAt = assertIsoDate(data.startAt, 'startAt');
  const endAt = assertIsoDate(data.endAt, 'endAt');
  if (Date.parse(endAt) <= Date.parse(startAt)) {
    throw new HttpsError('invalid-argument', 'endAt must be after startAt.');
  }
  const bannerURL = optionalString(data.bannerURL, 'bannerURL', 500) ?? '';
  const creatorName = optionalString(data.creatorName ?? request.auth?.token.name, 'creatorName', 80) ?? 'Organizer';

  const ref = adminDb.collection('elections').doc();
  const payload = {
    id: ref.id,
    title,
    shortDescription,
    description,
    organization,
    category,
    creatorUID: uid,
    creatorName,
    status: 'draft',
    visibility,
    resultsVisibility,
    selectionMode,
    maxSelections,
    rules,
    startAt,
    endAt,
    bannerURL,
    totalVotes: 0,
    candidateCount: 0,
    eligibleCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await ref.set(payload);
  await adminDb.collection('users').doc(uid).set(
    { roles: FieldValue.arrayUnion('creator'), updatedAt: serverTimestamp() },
    { merge: true }
  );
  await writeAuditLog({
    action: 'election.created',
    actorUID: uid,
    targetType: 'election',
    targetId: ref.id,
    summary: `Election created: ${title}`,
  });

  const snap = await ref.get();
  return ok(snap.data());
});

export const updateElection = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  await requireNotSuspended(uid);
  const data = (request.data ?? {}) as Record<string, unknown>;
  const electionId = assertValidId(data.electionId, 'electionId');
  const existing = await requireElectionOwnerOrAdmin(electionId, uid, request);

  if (['closed', 'cancelled', 'archived'].includes(existing.status) && !(await isSuperAdmin(uid, request))) {
    throw new HttpsError('failed-precondition', 'Closed, cancelled, or archived elections cannot be edited.');
  }

  const updates: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (data.title !== undefined) updates.title = assertString(data.title, 'title', 3, 120);
  if (data.shortDescription !== undefined) {
    updates.shortDescription = optionalString(data.shortDescription, 'shortDescription', 240) ?? '';
  }
  if (data.description !== undefined) updates.description = assertString(data.description, 'description', 1, 2000);
  if (data.organization !== undefined) updates.organization = assertString(data.organization, 'organization', 1, 120);
  if (data.category !== undefined) updates.category = assertEnum(data.category, 'category', CATEGORIES);
  if (data.visibility !== undefined) updates.visibility = assertEnum(data.visibility, 'visibility', VISIBILITIES);
  if (data.resultsVisibility !== undefined) {
    updates.resultsVisibility = assertEnum(data.resultsVisibility, 'resultsVisibility', RESULTS_VISIBILITIES);
  }
  if (data.selectionMode !== undefined) {
    updates.selectionMode = assertEnum(data.selectionMode, 'selectionMode', SELECTION_MODES);
  }
  if (data.maxSelections !== undefined) {
    updates.maxSelections = assertIntRange(data.maxSelections, 'maxSelections', 1, 20);
  }
  if (data.rules !== undefined) updates.rules = optionalString(data.rules, 'rules', 2000) ?? '';
  if (data.startAt !== undefined) updates.startAt = assertIsoDate(data.startAt, 'startAt');
  if (data.endAt !== undefined) updates.endAt = assertIsoDate(data.endAt, 'endAt');
  if (data.bannerURL !== undefined) updates.bannerURL = optionalString(data.bannerURL, 'bannerURL', 500) ?? '';

  const effectiveStart = String(updates.startAt ?? existing.startAt);
  const effectiveEnd = String(updates.endAt ?? existing.endAt);
  if (Date.parse(effectiveEnd) <= Date.parse(effectiveStart)) {
    throw new HttpsError('invalid-argument', 'endAt must be after startAt.');
  }

  const ref = adminDb.collection('elections').doc(electionId);
  await ref.update(updates);
  await writeAuditLog({
    action: 'election.updated',
    actorUID: uid,
    targetType: 'election',
    targetId: electionId,
    summary: 'Election settings updated.',
  });

  return ok((await ref.get()).data());
});

export const publishElection = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const electionId = assertValidId(request.data?.electionId, 'electionId');
  const existing = await requireElectionOwnerOrAdmin(electionId, uid, request);

  if (existing.status === 'suspended' && !(await isSuperAdmin(uid, request))) {
    throw new HttpsError('failed-precondition', 'Suspended elections must be approved by a Super Admin.');
  }
  if (['cancelled', 'archived', 'closed'].includes(existing.status)) {
    throw new HttpsError('failed-precondition', 'This election cannot be published from its current state.');
  }

  const candidatesSnap = await adminDb.collection('candidates').where('electionId', '==', electionId).limit(2).get();
  if (candidatesSnap.size < 2) {
    throw new HttpsError('failed-precondition', 'Add at least 2 candidates before publishing an election.');
  }

  const now = Date.now();
  const nextStatus = now >= Date.parse(existing.startAt) && now <= Date.parse(existing.endAt) ? 'active' : 'published';
  const ref = adminDb.collection('elections').doc(electionId);
  await ref.update({ status: nextStatus, updatedAt: serverTimestamp() });
  await writeAuditLog({
    action: 'election.published',
    actorUID: uid,
    targetType: 'election',
    targetId: electionId,
    summary: `Election status set to ${nextStatus}.`,
  });

  return ok({ id: electionId, status: nextStatus });
});

export const cancelElection = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const electionId = assertValidId(request.data?.electionId, 'electionId');
  await requireElectionOwnerOrAdmin(electionId, uid, request);

  const ref = adminDb.collection('elections').doc(electionId);
  await ref.update({ status: 'cancelled', updatedAt: serverTimestamp() });
  await writeAuditLog({
    action: 'election.cancelled',
    actorUID: uid,
    targetType: 'election',
    targetId: electionId,
    summary: 'Election cancelled.',
  });
  return ok({ id: electionId, status: 'cancelled' });
});

export const archiveElection = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const uid = requireAuth(request);
  const electionId = assertValidId(request.data?.electionId, 'electionId');
  await requireElectionOwnerOrAdmin(electionId, uid, request);

  const ref = adminDb.collection('elections').doc(electionId);
  await ref.update({ status: 'archived', updatedAt: serverTimestamp() });
  await writeAuditLog({
    action: 'election.archived',
    actorUID: uid,
    targetType: 'election',
    targetId: electionId,
    summary: 'Election archived.',
  });
  return ok({ id: electionId, status: 'archived' });
});

export const getElectionDetails = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const electionId = assertValidId(request.data?.electionId, 'electionId');
  const snap = await adminDb.collection('elections').doc(electionId).get();
  if (!snap.exists) {
    throw new HttpsError('not-found', 'Election not found.');
  }
  const election = snap.data()!;
  const isPublic =
    election.visibility === 'public' &&
    ['published', 'active', 'paused', 'closed', 'archived'].includes(election.status);

  if (!isPublic) {
    const uid = requireAuth(request);
    if (election.creatorUID !== uid && !(await isSuperAdmin(uid, request))) {
      throw new HttpsError('permission-denied', 'You do not have access to view this private election.');
    }
  }

  const candidatesSnap = await adminDb
    .collection('candidates')
    .where('electionId', '==', electionId)
    .orderBy('displayOrder', 'asc')
    .limit(200)
    .get();

  return ok({
    election,
    candidates: candidatesSnap.docs.map((d) => d.data()),
  });
});

export const listPublicElections = onCall({ region: FUNCTIONS_REGION }, async (request) => {
  const limitCount = request.data?.limit ? assertIntRange(request.data.limit, 'limit', 1, 100) : 50;
  const snap = await adminDb
    .collection('elections')
    .where('visibility', '==', 'public')
    .where('status', 'in', ['published', 'active', 'paused', 'closed'])
    .limit(limitCount)
    .get();

  return ok(snap.docs.map((d) => d.data()));
});
