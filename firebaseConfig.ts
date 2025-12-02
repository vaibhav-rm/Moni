import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth, initializeAuth, Persistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import Constants from 'expo-constants';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: Constants.expoConfig?.extra?.firebaseApiKey,
  authDomain: Constants.expoConfig?.extra?.firebaseAuthDomain,
  projectId: Constants.expoConfig?.extra?.firebaseProjectId,
  storageBucket: Constants.expoConfig?.extra?.firebaseStorageBucket,
  messagingSenderId: Constants.expoConfig?.extra?.firebaseMessagingSenderId,
  appId: Constants.expoConfig?.extra?.firebaseAppId,
  measurementId: Constants.expoConfig?.extra?.firebaseMeasurementId,
};


// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;

const reactNativePersistence = (storage: typeof ReactNativeAsyncStorage): Persistence => {
  return class {
    static type = 'LOCAL';
    type = 'LOCAL';

    async _isAvailable() {
      return true;
    }

    async _set(key: string, value: any) {
      try {
        await storage.setItem(key, JSON.stringify(value));
      } catch (e) { }
    }

    async _get(key: string) {
      try {
        const val = await storage.getItem(key);
        return val ? JSON.parse(val) : null;
      } catch (e) {
        return null;
      }
    }

    async _remove(key: string) {
      try {
        await storage.removeItem(key);
      } catch (e) { }
    }

    _addListener() { }
    _removeListener() { }
  } as unknown as Persistence;
};

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
  // Initialize Auth with persistence
  auth = initializeAuth(app, {
    persistence: reactNativePersistence(ReactNativeAsyncStorage)
  });
} else {
  app = getApp();
  auth = getAuth(app);
}

const db = getFirestore(app);

export { auth, db };
