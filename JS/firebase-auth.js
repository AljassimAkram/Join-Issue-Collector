import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getDatabase,
  ref,
  set,
  get,
  update,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";

/** Firebase web configuration. */
const firebaseConfig = {
  apiKey: "AIzaSyDSm0mwfkno85Wydg8RLTS9FAXJ4_X2Ip0",
  authDomain: "join-aj.firebaseapp.com",
  databaseURL: "https://join-aj-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "join-aj",
  storageBucket: "join-aj.firebasestorage.app",
  messagingSenderId: "1054967108045",
  appId: "1:1054967108045:web:1801466b8d9733754b7484",
};

/** Initializes the Firebase app and shared services. */
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

export {
  auth,
  db,
  ref,
  set,
  get,
  update,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
};