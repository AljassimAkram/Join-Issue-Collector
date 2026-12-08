
/**
 * Holt die URL-Parameter und extrahiert den Wert des Parameters "msg".
 * @type {URLSearchParams}
 */
const urlParams = new URLSearchParams(window.location.search);
const msg = urlParams.get("msg");
let msgBox = document.getElementById("msgBox");

/**
 * Authenticates the user and handles login errors.
 * @returns {Promise<void>}
 */
async function userLogIn() {
  clearLoginErrors();
  try {
    const user = await authenticateUser();
    loginUser(user);
  } catch (error) {
    console.error("Login failed:", error.message);
    showLoginError("password-error", "Login failed. Please try again.");
  }
}

/**
 * Signs in the user through Firebase Authentication.
 * @returns {Promise<Object>} The authenticated user profile.
 */
async function authenticateUser() {
  const { auth, signInWithEmailAndPassword } = await import("./firebase-auth.js");
  const { user } = await signInWithEmailAndPassword(auth, email.value.trim(), password.value);
  try {
    return await loadUserProfile(user.uid);
  } catch (error) {
    await auth.signOut();
    throw error;
  }
}

/**
 * Loads the authenticated user's profile from Firebase.
 * @param {string} uid - Firebase user ID.
 * @returns {Promise<Object>} The user profile.
 */
async function loadUserProfile(uid) {
  const { db, ref, get } = await import("./firebase-auth.js");
  const snapshot = await get(ref(db, `profiles/${uid}`));
  if (!snapshot.exists()) throw new Error("Profile not found.");
  const profile = snapshot.val();
  const names = profile.name.trim().split(/\s+/);
  const initialien = names.slice(0, 2).map(n => n[0]).join("").toUpperCase();
  return { ...profile, uid, initialien, letter: initialien[0] };
}

/** Entfernt die bisherigen Fehlermeldungen beim Login. */
function clearLoginErrors() {
  document.getElementById("email-error").innerHTML = "";
  document.getElementById("password-error").innerHTML = "";
}

/** Zeigt eine Fehlermeldung für das angegebene Eingabefeld an. */
function showLoginError(id, message) {
  let error = document.getElementById(id);
  error.style.display = "flex";
  error.innerHTML = message;
}

/** Speichert den angemeldeten Benutzer und leitet ihn weiter. */
function loginUser(user) {
  localStorage.setItem("loggedInUser", JSON.stringify(user));
  window.location.href = "../HTML/summary.html";
  email.value = "";
  password.value = "";
}

/**
 * Starts a guest session without accessing private data.
 * @returns {Promise<void>}
 */
async function guestLogin() {
  const { auth } = await import("./firebase-auth.js");
  await auth.signOut();
  localStorage.removeItem("currentUser");
  localStorage.removeItem("contacts");
  saveTasksInLocalStorage({});
  const guestUser = { name: "", email: null, color: "#95a5a6", initialien: "G" };
  localStorage.setItem("loggedInUser", JSON.stringify(guestUser));
  window.location.href = "../HTML/summary.html";
}
