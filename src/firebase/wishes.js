import { db } from './config.js';
import { collection, doc, setDoc, getDoc, updateDoc, increment, serverTimestamp, Timestamp } from 'firebase/firestore';
import { nanoid } from 'nanoid';

const WISHES_COLLECTION = 'wishes';

export async function createWish(wishData) {
  const id = nanoid(8);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  const wish = {
    ...wishData,
    id,
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromDate(expiresAt),
    views: 0,
  };
  
  await setDoc(doc(db, WISHES_COLLECTION, id), wish);
  return id;
}

export async function getWish(id) {
  const docRef = doc(db, WISHES_COLLECTION, id);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) {
    return null;
  }
  
  return { id: docSnap.id, ...docSnap.data() };
}

export async function incrementViews(id) {
  const docRef = doc(db, WISHES_COLLECTION, id);
  await updateDoc(docRef, {
    views: increment(1),
  });
}
