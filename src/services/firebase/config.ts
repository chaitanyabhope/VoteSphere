/**
 * VoteSphere — Firebase Integration Preparation (Part 1)
 *
 * IMPORTANT:
 * Firebase is NOT connected in Part 1.
 * Do NOT store private keys, service account JSON files, or Firebase Admin SDK
 * credentials anywhere inside the frontend repository.
 *
 * Future phases will initialize Firebase Web SDK using public VITE_FIREBASE_*
 * environment variables alongside strict Firestore Security Rules and Cloud Functions.
 */

export interface FirebasePublicConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

export const firebasePublicConfig: FirebasePublicConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export function isFirebaseConfigured(): boolean {
  const flagEnabled = import.meta.env.VITE_FIREBASE_CONNECTED === 'true';
  return (
    flagEnabled &&
    Boolean(firebasePublicConfig.apiKey) &&
    Boolean(firebasePublicConfig.projectId) &&
    Boolean(firebasePublicConfig.authDomain) &&
    !firebasePublicConfig.apiKey.startsWith('your_')
  );
}

export function getFirebaseStatusMessage(): string {
  if (isFirebaseConfigured()) {
    return 'Firebase configuration detected.';
  }
  return 'Firebase is not connected yet (Part 1 UI Foundation). All live auth, database, and ballot operations are disabled.';
}
