
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  orderBy,
  onSnapshot,
  serverTimestamp,
  limit,
  writeBatch,
  updateDoc,
  arrayUnion,
  documentId,
  startAt,
  endAt
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { getDatabase, ref, set, onValue, onDisconnect, serverTimestamp as rtdbServerTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-storage.js";
import { deleteDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB8e-4TyexOIeNzVQDEYkO_cAABQS5F2wc",
  authDomain: "onlytwo-906aa.firebaseapp.com",
  projectId: "onlytwo-906aa",
  storageBucket: "onlytwo-906aa.firebasestorage.app",
  messagingSenderId: "109036589449",
  appId: "1:109036589449:web:cbd67c8b1eabad9f6a5158",
  measurementId: "G-KN85CE6Z4T"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const rtdb = getDatabase(app, "https://onlytwo-906aa-default-rtdb.asia-southeast1.firebasedatabase.app");
const storage = getStorage(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

export {
  app,
  auth,
  db,
  rtdb, storage, storageRef, uploadBytes, getDownloadURL, deleteDoc,
  ref,
  set,
  onValue,
  onDisconnect,
  rtdbServerTimestamp,
  googleProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  orderBy,
  onSnapshot,
  serverTimestamp,
  limit,
  writeBatch,
  updateDoc,
  arrayUnion,
  documentId,
  startAt,
  endAt
};

console.log("ChatBuddy Firebase initialized.");
