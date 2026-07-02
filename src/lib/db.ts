import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  getDocs,
  serverTimestamp,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "./firebase";

// -- users/{userId} --

export const getUserProfile = async (userId: string) => {
  const docRef = doc(db, "users", userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};

export const createUserProfile = async (userId: string, data: any) => {
  const docRef = doc(db, "users", userId);
  
  // Clean undefined fields which cause Firebase to crash
  const cleanData = { ...data };
  Object.keys(cleanData).forEach(key => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  // Prevent overwriting createdAt if it already exists
  if (cleanData.createdAt) {
    delete cleanData.createdAt;
  }

  const payload: any = {
    ...cleanData,
    lastActiveAt: serverTimestamp(),
  };
  
  if (!data.createdAt) {
    payload.createdAt = serverTimestamp();
  }

  await setDoc(docRef, payload, { merge: true });
};

export const updateUserProfile = async (userId: string, data: any) => {
  const docRef = doc(db, "users", userId);
  await updateDoc(docRef, {
    ...data,
    lastActiveAt: serverTimestamp(),
  });
};

// -- users/{userId}/skillLevels/{skill} --

export const getSkillLevel = async (userId: string, skill: string) => {
  const docRef = doc(db, `users/${userId}/skillLevels`, skill);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};

export const setSkillLevel = async (
  userId: string,
  skill: string,
  data: any,
) => {
  const docRef = doc(db, `users/${userId}/skillLevels`, skill);
  await setDoc(
    docRef,
    {
      ...data,
      skill,
      lastAssessedAt: serverTimestamp(),
    },
    { merge: true },
  );
};

// -- users/{userId}/practiceSessions/{sessionId} --

export const getPracticeSessions = async (userId: string) => {
  const q = query(
    collection(db, `users/${userId}/practiceSessions`),
    orderBy("date", "desc"),
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const addPracticeSession = async (
  userId: string,
  sessionId: string,
  data: any,
) => {
  const docRef = doc(db, `users/${userId}/practiceSessions`, sessionId);
  await setDoc(docRef, {
    ...data,
    date: serverTimestamp(),
  });
};

// -- users/{userId}/mistakes/{mistakeId} --

export const getMistakes = async (userId: string) => {
  const q = query(
    collection(db, `users/${userId}/mistakes`),
    orderBy("lastSeenAt", "desc"),
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const addMistake = async (
  userId: string,
  mistakeId: string,
  data: any,
) => {
  const docRef = doc(db, `users/${userId}/mistakes`, mistakeId);
  await setDoc(
    docRef,
    {
      ...data,
      lastSeenAt: serverTimestamp(),
    },
    { merge: true },
  );
};

// -- users/{userId}/reviewItems/{reviewItemId} --

export const getReviewItems = async (userId: string) => {
  const q = query(
    collection(db, `users/${userId}/reviewItems`),
    orderBy("createdAt", "desc"),
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const addReviewItem = async (
  userId: string,
  reviewItemId: string,
  data: any,
) => {
  const docRef = doc(db, `users/${userId}/reviewItems`, reviewItemId);
  await setDoc(
    docRef,
    {
      ...data,
      createdAt: serverTimestamp(),
    },
    { merge: true },
  );
};

// -- users/{userId}/progressSnapshots/{date} --

export const getProgressSnapshots = async (userId: string) => {
  const q = query(
    collection(db, `users/${userId}/progressSnapshots`),
    orderBy("date", "desc"),
    limit(30),
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const setProgressSnapshot = async (
  userId: string,
  date: string,
  data: any,
) => {
  const docRef = doc(db, `users/${userId}/progressSnapshots`, date);
  await setDoc(
    docRef,
    {
      ...data,
      date,
    },
    { merge: true },
  );
};

// -- users/{userId}/settings/app --

export const getAppSettings = async (userId: string) => {
  const docRef = doc(db, `users/${userId}/settings`, "app");
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};

export const setAppSettings = async (userId: string, data: any) => {
  const docRef = doc(db, `users/${userId}/settings`, "app");
  await setDoc(docRef, data, { merge: true });
};
