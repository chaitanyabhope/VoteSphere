import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
  connectAuthEmulator,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  connectFirestoreEmulator,
  type Firestore,
} from 'firebase/firestore';
import {
  getFunctions,
  connectFunctionsEmulator,
  type Functions,
} from 'firebase/functions';
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
  type AppCheck,
} from 'firebase/app-check';
import appletConfig from '../../firebase-applet-config.json';

export interface VoteSphereFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  firestoreDatabaseId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
  recaptchaSiteKey?: string;
  functionsRegion: string;
}

function readEnv(key: string): string {
  const val = import.meta.env[key];
  return typeof val === 'string' ? val.trim() : '';
}

function isPlaceholder(value: string): boolean {
  if (!value) return true;
  return (
    value.startsWith('your_') ||
    value.startsWith('your-') ||
    value === 'REPLACE_ME'
  );
}

/**
 * Resolves Firebase public client configuration.
 * Explicit non-placeholder VITE_FIREBASE_* environment variables override the
 * provisioned firebase-applet-config.json so external deployments work cleanly.
 */
export function resolveFirebaseConfig(): VoteSphereFirebaseConfig {
  const envApiKey = readEnv('VITE_FIREBASE_API_KEY');
  const envProjectId = readEnv('VITE_FIREBASE_PROJECT_ID');
  const useEnv = !isPlaceholder(envApiKey) && !isPlaceholder(envProjectId);

  const fallbackDbId = appletConfig.firestoreDatabaseId || '(default)';
  const envDbId = readEnv('VITE_FIREBASE_DATABASE_ID');

  return {
    apiKey: useEnv ? envApiKey : appletConfig.apiKey || '',
    authDomain:
      (useEnv && !isPlaceholder(readEnv('VITE_FIREBASE_AUTH_DOMAIN'))
        ? readEnv('VITE_FIREBASE_AUTH_DOMAIN')
        : appletConfig.authDomain) || '',
    projectId: useEnv ? envProjectId : appletConfig.projectId || '',
    firestoreDatabaseId: !isPlaceholder(envDbId) ? envDbId : fallbackDbId,
    storageBucket:
      (useEnv && !isPlaceholder(readEnv('VITE_FIREBASE_STORAGE_BUCKET'))
        ? readEnv('VITE_FIREBASE_STORAGE_BUCKET')
        : appletConfig.storageBucket) || '',
    messagingSenderId:
      (useEnv && !isPlaceholder(readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'))
        ? readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID')
        : appletConfig.messagingSenderId) || '',
    appId:
      (useEnv && !isPlaceholder(readEnv('VITE_FIREBASE_APP_ID'))
        ? readEnv('VITE_FIREBASE_APP_ID')
        : appletConfig.appId) || '',
    measurementId:
      readEnv('VITE_FIREBASE_MEASUREMENT_ID') ||
      appletConfig.measurementId ||
      '',
    recaptchaSiteKey:
      readEnv('VITE_FIREBASE_RECAPTCHA_SITE_KEY') ||
      appletConfig.recaptchaSiteKey ||
      '',
    functionsRegion: readEnv('VITE_FIREBASE_FUNCTIONS_REGION') || 'asia-south1',
  };
}

export const firebaseConfig = resolveFirebaseConfig();

export function isFirebaseConfigured(): boolean {
  return Boolean(
    !isPlaceholder(firebaseConfig.apiKey) &&
      !isPlaceholder(firebaseConfig.projectId) &&
      !isPlaceholder(firebaseConfig.appId)
  );
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let functionsInstance: Functions | null = null;
let appCheckInstance: AppCheck | null = null;
let emulatorsConnected = false;

if (isFirebaseConfigured()) {
  appInstance = getApps().length > 0 ? getApp() : initializeApp({
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
    ...(firebaseConfig.measurementId ? { measurementId: firebaseConfig.measurementId } : {}),
  });

  authInstance = getAuth(appInstance);
  setPersistence(authInstance, browserLocalPersistence).catch(() => {
    // Fallback gracefully in restricted browsing contexts
  });

  // CRITICAL: Pass firestoreDatabaseId explicitly to avoid hitting the wrong database.
  dbInstance = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
  functionsInstance = getFunctions(appInstance, firebaseConfig.functionsRegion);

  if (
    typeof window !== 'undefined' &&
    firebaseConfig.recaptchaSiteKey &&
    !isPlaceholder(firebaseConfig.recaptchaSiteKey)
  ) {
    try {
      appCheckInstance = initializeAppCheck(appInstance, {
        provider: new ReCaptchaV3Provider(firebaseConfig.recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch {
      // Do not break app startup if App Check site key is misconfigured locally
    }
  }

  if (
    !emulatorsConnected &&
    readEnv('VITE_FIREBASE_USE_EMULATORS') === 'true' &&
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    emulatorsConnected = true;
    connectAuthEmulator(authInstance, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(dbInstance, '127.0.0.1', 8080);
    connectFunctionsEmulator(functionsInstance, '127.0.0.1', 5001);
  }
}

export const app = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const functions = functionsInstance;
export const appCheck = appCheckInstance;

export const FIREBASE_DB_ID = firebaseConfig.firestoreDatabaseId;
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_FUNCTIONS_REGION = firebaseConfig.functionsRegion;

export type ConnectionCheckResult = {
  connected: boolean;
  offline: boolean;
  message?: string;
};

let connectionCheckPromise: Promise<ConnectionCheckResult> | null = null;

/**
 * Startup connectivity check against Firestore server.
 * Runs once per session to catch offline/config issues early without burning reads.
 */
export function testConnection(): Promise<ConnectionCheckResult> {
  if (!dbInstance) {
    return Promise.resolve({
      connected: false,
      offline: false,
      message: 'Firebase client configuration is missing.',
    });
  }
  if (connectionCheckPromise) {
    return connectionCheckPromise;
  }
  connectionCheckPromise = (async () => {
    try {
      await getDocFromServer(doc(dbInstance, 'test', 'connection'));
      return { connected: true, offline: false };
    } catch (error) {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error('Please check your Firebase configuration.');
        return {
          connected: false,
          offline: true,
          message: 'Firestore client appears offline. Please check your Firebase configuration.',
        };
      }
      // Permission-denied still confirms the Firestore endpoint responded live.
      return { connected: true, offline: false };
    }
  })();
  return connectionCheckPromise;
}

if (typeof window !== 'undefined' && isFirebaseConfigured()) {
  void testConnection();
}
