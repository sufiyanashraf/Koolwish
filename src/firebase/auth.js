import { auth, googleProvider } from './config.js';
import { signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged } from 'firebase/auth';

let currentUser = null;
let authListeners = [];

export function initAuth() {
  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    authListeners.forEach(fn => fn(user));
  });
}

export function onAuthChange(callback) {
  authListeners.push(callback);
  if (currentUser !== undefined) callback(currentUser);
  return () => {
    authListeners = authListeners.filter(fn => fn !== callback);
  };
}

export function getUser() {
  return currentUser;
}

export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Sign-in error:', error);
    throw error;
  }
}

export async function signOut() {
  try {
    await firebaseSignOut(auth);
    currentUser = null;
  } catch (error) {
    console.error('Sign-out error:', error);
    throw error;
  }
}
