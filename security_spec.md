# Moodly Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` (including `analyses`, `conversations`, and `messages`) can only be read, listed, created, updated, or deleted by the authenticated user whose `request.auth.uid == userId`.
2. **Owner Field Integrity**: Every document's `ownerId` must equal `request.auth.uid` on create and remain immutable on update.
3. **No PII Storage**: User emails, phone numbers, and passwords are never stored in Firestore profile documents.
4. **Master Gate for Subcollections**: Every message inside `/users/{userId}/conversations/{conversationId}/messages/{messageId}` verifies the parent conversation exists and belongs to `userId`.
5. **Strict Timestamps**: `createdAt` and `updatedAt` are validated against `request.time`.
6. **Bounded Strings & Lists**: All strings and arrays have strict `.size()` limits matching `firebase-blueprint.json`.
7. **Default Deny**: Root catch-all denies all unspecified paths.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1/analyses/a1`.
2. User `u2` reading `/users/u1/analyses/a1`.
3. User `u2` listing `/users/u1/conversations`.
4. User `u1` creating analysis with `ownerId: "u2"` (Identity Spoofing).
5. User `u1` creating profile with shadow field `isAdmin: true` (Shadow Field Injection).
6. User `u1` creating analysis with `originalText` > 6,000 chars (Resource Poisoning).
7. User `u1` creating analysis with invalid `primaryEmotion: "NotAnEmotion"`.
8. User `u1` creating document with poisoned ID containing spaces/slashes or > 128 chars.
9. User `u1` updating analysis to mutate `ownerId` or `createdAt` (Immortal Field Violation).
10. User `u1` updating profile with invalid `uiLanguage: "fr"` (Value Poisoning).
11. User `u1` creating chat message under a non-existent `conversationId` (Orphan Write).
12. User `u1` creating analysis with client-spoofed `createdAt` != `request.time`.
