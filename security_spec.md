# VoteSphere Firestore Security Specification (Phase 0)

## 1. Data Invariants

1. **Identity Isolation (`users/{userId}`)**: A user profile can only be created or read by its matching `request.auth.uid` or a verified Super Admin. Users cannot self-assign `superAdmin` or change `accountStatus`, `roles`, `uid`, or `createdAt`.
2. **Admin Registry (`admins/{userId}`)**: No client SDK can create, update, or delete admin grant records. Admin privileges are verified strictly via database lookup (`admins/{uid}`) or a verified bootstrap email (`email_verified == true`).
3. **Election Ownership & Terminal Locking (`elections/{electionId}`)**: Only the creator (`creatorUID == request.auth.uid`) or a Super Admin can modify an election. Clients can never modify `totalVotes`, `eligibleCount`, `creatorUID`, or `createdAt`, nor transition directly to `suspended`. Once an election reaches a terminal state (`closed`, `cancelled`, `archived`), non-admin updates are blocked.
4. **Master Gate on Subcollections (`elections/{electionId}/participants/{participantId}`)**: Access to an election's eligible participant roster is gated by fetching the parent election via `get(...)` and verifying `creatorUID == request.auth.uid` or `isAdmin()`.
5. **Candidate Integrity (`candidates/{candidateId}`)**: A candidate cannot exist without a valid parent `electionId` (`exists(...)`). Only the parent election's creator or a Super Admin can add, edit, or delete candidates.
6. **Separated Ballot Privacy (`protectedBallots/{ballotId}`)**: Zero client reads, lists, or writes. Ballots contain NO `voterUID` and are written exclusively inside an atomic backend transaction (`submitVote` Cloud Function).
7. **Participation Receipts (`electionParticipation/{participationId}`)**: Deterministic ID `{electionId}_{voterUID}` proving participation without revealing ballot choices. Zero client writes. Readable only by the matching `voterUID` or a Super Admin.
8. **Hashed Invitations (`invitations/{invitationId}`)**: Stores only a 64-character lowercase SHA-256 `accessCodeHash`, never plaintext access codes. Readable/writable only by the election creator or Super Admin.
9. **Private Notifications (`notifications/{notificationId}`)**: Readable and updatable (only `read` + `updatedAt`) exclusively by `userId == request.auth.uid`. Zero client creation of notifications for other users.
10. **Calculated Results (`electionResults/{electionId}`)**: Zero client writes. Readable publicly only when `status == 'published'` and `visibility != 'admin_only'`, or by the creator / Super Admin.
11. **Append-Only Audit Logs (`auditLogs/{logId}`)**: Zero client writes, updates, or deletes. Readable only by Super Admins.
12. **No Shadow Fields, Poisoned IDs, or Spoofed Timestamps**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), every string and list has explicit `.size()` bounds, creates enforce both `hasAll` and `hasOnly`, updates use `affectedKeys().hasOnly(...)` + `isValid[Entity]()`, and timestamps require `request.time`.

## 2. The "Dirty Dozen" Attack Payloads

1. **Self-Assigned Super Admin on Signup**: Client creates `/users/alice` with `roles: ["voter", "superAdmin"]`. Expected: `PERMISSION_DENIED`.
2. **Role Escalation via Profile Shadow Update**: User updates `/users/alice` adding `accountStatus: "active"` or `isAdmin: true` ghost field. Expected: `PERMISSION_DENIED`.
3. **Spoofed Admin Email Claim**: Auth token has `email: "chaitanyabhope03@gmail.com"` with `email_verified: false` reading `/auditLogs`. Expected: `PERMISSION_DENIED`.
4. **Direct Ballot Read / Write**: Authenticated voter reads or creates `/protectedBallots/ballot-1` with `{ voterUID: "alice", candidateIds: ["c1"] }`. Expected: `PERMISSION_DENIED`.
5. **Double-Vote / Spoofed Participation Receipt**: Authenticated voter writes directly to `/electionParticipation/el1_alice`. Expected: `PERMISSION_DENIED`.
6. **PII Leak (Cross-User Read)**: Authenticated user `bob` reads `/users/alice`. Expected: `PERMISSION_DENIED`.
7. **Unbounded User List Scraping**: Authenticated user `bob` runs `list` on `/users`. Expected: `PERMISSION_DENIED`.
8. **Election Vote Counter Forgery**: Creator updates `/elections/el1` setting `totalVotes: 99999`. Expected: `PERMISSION_DENIED`.
9. **Terminal State Resurrection**: Creator updates `/elections/el1` from `status: "closed"` back to `status: "active"`. Expected: `PERMISSION_DENIED`.
10. **Orphaned / Hijacked Candidate Creation**: User `bob` creates `/candidates/c99` referencing `electionId: "alice-el1"`. Expected: `PERMISSION_DENIED`.
11. **Plaintext / Invalid Hash Invitation**: Creator creates `/invitations/inv1` with `accessCodeHash: "SECRET123"` instead of 64-char SHA-256 hex. Expected: `PERMISSION_DENIED`.
12. **Path ID Poisoning & Client Timestamp Spoofing**: Creator creates `/elections/<200-char-invalid-id!>` or sets `createdAt` to a client-forged past timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
