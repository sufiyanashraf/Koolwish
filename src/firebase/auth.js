import { auth, googleProvider } from './config.js';
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';

let currentUser = null;
let authListeners = [];

export function initAuth() {
  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    authListeners.forEach(fn => fn(user));
  });

  // Handle redirect result (for when popup fails and we fallback to redirect)
  getRedirectResult(auth)
    .then((result) => {
      if (result?.user) {
        currentUser = result.user;
        authListeners.forEach(fn => fn(result.user));
      }
    })
    .catch((error) => {
      console.error('Redirect sign-in error:', error);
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
    // Try popup first
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    // If popup is blocked or fails, fallback to redirect
    if (
      error.code === 'auth/popup-blocked' ||
      error.code === 'auth/popup-closed-by-user' ||
      error.code === 'auth/cancelled-popup-request' ||
      error.code === 'auth/operation-not-supported-in-this-environment'
    ) {
      console.log('Popup failed, falling back to redirect sign-in...');
      await signInWithRedirect(auth, googleProvider);
      // After redirect, the page reloads and getRedirectResult in initAuth handles it
      return null;
    }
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
