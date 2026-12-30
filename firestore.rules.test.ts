/**
 * Moodly Firestore Security Rules — Specification Verification Matrix
 * Documents expected outcomes for the 12 adversarial payloads in security_spec.md.
 */

export const DIRTY_DOZEN_CASES = [
  { id: 1, label: 'Unauthenticated read of /users/u1/analyses/a1', expected: 'PERMISSION_DENIED' },
  { id: 2, label: 'Cross-user read (u2 -> /users/u1/analyses/a1)', expected: 'PERMISSION_DENIED' },
  { id: 3, label: 'Cross-user list (u2 -> /users/u1/conversations)', expected: 'PERMISSION_DENIED' },
  { id: 4, label: 'Identity spoofing (ownerId != auth.uid)', expected: 'PERMISSION_DENIED' },
  { id: 5, label: 'Shadow field injection (isAdmin: true)', expected: 'PERMISSION_DENIED' },
  { id: 6, label: 'Oversized originalText (> 6000 chars)', expected: 'PERMISSION_DENIED' },
  { id: 7, label: 'Invalid primaryEmotion enum', expected: 'PERMISSION_DENIED' },
  { id: 8, label: 'Poisoned document ID (> 128 chars or invalid chars)', expected: 'PERMISSION_DENIED' },
  { id: 9, label: 'Immutable field mutation (ownerId / createdAt)', expected: 'PERMISSION_DENIED' },
  { id: 10, label: 'Invalid uiLanguage enum on profile update', expected: 'PERMISSION_DENIED' },
  { id: 11, label: 'Orphan message under missing conversation', expected: 'PERMISSION_DENIED' },
  { id: 12, label: 'Spoofed createdAt timestamp != request.time', expected: 'PERMISSION_DENIED' },
] as const;
