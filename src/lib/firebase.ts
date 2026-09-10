import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User
} from "firebase/auth";

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyB7DmOntMQNQzrqaP-IBg_TnAVdOzcKBpg",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "mail-s3nder.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "mail-s3nder",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:798361238411:web:fd23429c6ed24c8bf5cd8e",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "798361238411"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

export async function signInWithGoogleForGmail() {
  const provider = new GoogleAuthProvider();
  provider.addScope("https://www.googleapis.com/auth/userinfo.email");
  provider.addScope("https://www.googleapis.com/auth/userinfo.profile");
  provider.addScope("https://www.googleapis.com/auth/gmail.send");
  provider.setCustomParameters({
    prompt: "consent"
  });

  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);

  if (!credential?.accessToken) {
    throw new Error("Google did not return a Gmail access token. Please ensure Gmail API permissions are granted.");
  }

  return {
    user: result.user,
    idToken: await result.user.getIdToken(),
    googleAccessToken: credential.accessToken
  };
}

export async function logoutFirebase() {
  await signOut(auth);
}

export function onUserAuthStateChanged(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
