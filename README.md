# VoteSphere

**Your Voice. Your Vote. Your Future.**

VoteSphere is a digital election and voting platform built with React, TypeScript, Vite, Tailwind CSS, HashRouter (GitHub Pages compatible), Firebase Authentication, Cloud Firestore, and deployable TypeScript Firebase Cloud Functions.

> **Important Scope Notice:** VoteSphere separates voter participation records (`electionParticipation`) from anonymous ballots (`protectedBallots`, zero client access) to reduce direct exposure of voter choices. That architectural separation does **not** guarantee mathematical anonymity against a compromised cloud administrator, and VoteSphere is **not** certified infrastructure for government or statutory public elections.

---

## What Is Included

- **Landing & Public Pages (Prompt 1):** Brand identity, features, how it works, about, privacy, terms, and responsive navigation.
- **User Workspace (Prompt 2):** Dashboard overview, election discovery, details, candidate profiles, participation history (`/my-votes`), results, notifications, profile, settings, and invitation access.
- **Creator Studio, Voting & Admin Console (Prompt 3):** 6-step election creation wizard, creator dashboard, candidate/participant/invitation management, analytics, interactive ballot review flow, and Super Admin console.
- **Firebase Backend Integration (Prompt 4):**
  - Real Firebase SDK initialization (`src/lib/firebase.ts`) passing `firestoreDatabaseId` explicitly.
  - Real **Google Sign-In** (`signInWithPopup`) and **Mobile Phone OTP** (`RecaptchaVerifier` + `signInWithPhoneNumber`) on `/login`, `/register`, `/verify-otp`, and `/forgot-password`.
  - Hardened Firestore Security Rules (`firestore.rules`) validated with `@firebase/eslint-plugin-security-rules`, composite indexes (`firestore.indexes.json`), and blueprint (`firebase-blueprint.json`).
  - Complete external-deployable **TypeScript Cloud Functions** package under `functions/` for atomic ballot submission, SHA-256 invitation validation, election lifecycle, candidate/participant management, results calculation, and Super Admin moderation.
  - Clear **Live Mode vs Demo Mode** switch in the workspace header so visitors can preview the app before signing in, while authenticated actions never silently fall back to fake success.

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Build for GitHub Pages subpath deployment:

```bash
VITE_BASE_URL=/votesphere/ npm run build
```

Run unit tests:

```bash
npx tsx --test src/utils/*.test.ts
```

Lint Firestore Security Rules:

```bash
npx eslint firestore.rules
```

---

## Step-by-Step Firebase Console Setup (Beginner Guide)

1. **Create or select a Firebase project** at [console.firebase.google.com](https://console.firebase.google.com).
2. **Register a Web App:** Project Settings → General → Your apps → Web (`</>`). Copy the public client identifiers into `.env.local` (copy `.env.example` first).
3. **Enable Authentication Providers:**
   - **Google Sign-In:** Authentication → Sign-in method → Google → Enable.
   - **Phone Authentication (SMS OTP):** Authentication → Sign-in method → Phone → Enable.
4. **Add Authorized Domains:** Authentication → Settings → Authorized domains → add:
   - `localhost`
   - Your GitHub Pages domain (e.g., `<your-username>.github.io`)
   - Any custom domain you deploy to
5. **Configure Phone OTP Test Numbers (Recommended during dev):**
   - Authentication → Sign-in method → Phone → *Phone numbers for testing* (avoids consuming SMS quota).
   - Firebase automatically attaches reCAPTCHA protection for web Phone Auth.
6. **Create Cloud Firestore Database:**
   - Build → Firestore Database → Create database (choose a nearby region such as `asia-south1`).
   - Record the database ID (e.g., `(default)` or your custom database ID) in `VITE_FIREBASE_DATABASE_ID`.
7. **Cloud Functions & Billing Note (Blaze Plan):**
   - Deploying the `functions/` package (required for server-verified `submitVote`, `validateInvitation`, and `publishElectionResults`) requires upgrading your own Firebase project to the **Blaze (pay-as-you-go)** plan.
   - **Note:** AI Studio Starter Tier projects do not allow Cloud Functions deployment or Admin SDK IAM operations. Client Auth + Firestore work on the Starter Tier project; deploy `functions/` to your own Blaze-enabled Firebase project.
8. **Optional Firebase App Check:**
   - Enable App Check with reCAPTCHA v3 in Firebase Console and set `VITE_FIREBASE_RECAPTCHA_SITE_KEY` in `.env.local`.
9. **Environment Variables (`.env.local`):**
   - Copy `.env.example` to `.env.local` and fill in your `VITE_FIREBASE_*` values.
   - **Never** commit `.env.local`, service account JSON keys, or Admin SDK credentials. `.gitignore` already ignores `.env*` while keeping `.env.example`.
10. **Bootstrap Initial Super Admin (Never from Client Code):**
    - Option A (Firestore Admin Registry): In Firebase Console → Firestore Database, create document `admins/<USER_UID>` with fields `{ uid: "<USER_UID>", grantedBy: "console-bootstrap", grantedAt: <timestamp>, label: "Primary Admin" }`.
    - Option B (Trusted Admin SDK Custom Claim on your own server/local machine with credentials kept outside the repo):
      ```js
      await admin.auth().setCustomUserClaims('<USER_UID>', { superAdmin: true });
      ```
    - Review and update `firestore.rules` before sharing your deployment broadly.

---

## Exact Firebase Deployment Commands

```bash
# 1. Install dependencies & verify frontend build
npm install
npm run build

# 2. Install & build Cloud Functions (in functions/ directory)
cd functions
npm install
npm run build
cd ..

# 3. Sign in to Firebase CLI and select your Blaze-enabled project
firebase login
firebase use --add

# 4. Deploy hardened Firestore security rules & composite indexes
firebase deploy --only firestore:rules,firestore:indexes

# 5. Deploy Cloud Functions
firebase deploy --only functions
```

---

## Firestore Security Rules Testing (Emulator Suite)

`firestore.rules.test.ts` contains the full Dirty Dozen security test suite (self-assigned `superAdmin`, shadow field updates, spoofed unverified admin email, direct `protectedBallots` read/write, spoofed `electionParticipation` writes, cross-user PII reads, unbounded list scraping, vote counter forgery, terminal state reopening, hijacked candidate creation, plaintext invitation codes, and poisoned IDs/timestamps).

To run locally with the Firebase Emulator Suite:

```bash
npm install --save-dev @firebase/rules-unit-testing
firebase emulators:exec --only firestore "npx tsx --test firestore.rules.test.ts"
```

---

## Security & Privacy Notes

- No passwords, plaintext invitation codes, OTP codes, or Aadhaar numbers are ever stored.
- Invitations store only lowercase 64-character SHA-256 hashes (`accessCodeHash`).
- `protectedBallots` contains no `voterUID` and blocks all client reads/writes (`allow read, write: if false`).
- `electionParticipation` uses deterministic IDs (`{electionId}_{voterUID}`) and stores participation status only — never ballot choices.
- Audit logs (`auditLogs`) are append-only server writes and never log OTPs, credentials, or ballot choices.
- Always review and harden `firestore.rules` and App Check settings before production use.
