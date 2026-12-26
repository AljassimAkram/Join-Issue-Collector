let isLoginPending = false;

/** Enables or disables login buttons while signing in. @param {boolean} pending - Login state. */
function setLoginPending(pending) {
  isLoginPending = pending;
  for (const button of document.querySelectorAll(".login-btn, .guest-login")) {
    button.disabled = pending;
  }
}

/** Validates the login fields. @returns {boolean} Valid credentials format. */
function validateLoginFields() {
  const address = email?.value.trim() || "";
  const validEmail = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(address);
  const validPassword = Boolean(password?.value);
  if (!validEmail) {
    showLoginError("email-error", "Please enter a valid email address.");
  }
  if (!validPassword) {
    showLoginError("password-error", "Please enter your password.");
  }
  return validEmail && validPassword;
}

/** Authenticates the user and handles login errors. @returns {Promise<void>} Login operation. */
async function userLogIn() {
  if (isLoginPending) return;
  clearLoginErrors();
  if (!validateLoginFields()) return;
  setLoginPending(true);
  try {
    await finishAuthenticatedLogin(await authenticateUser());
  } catch (error) {
    handleLoginFailure(error);
  } finally {
    setLoginPending(false);
  }
}

/**
 * Signs in through Firebase Authentication and loads the user's profile.
 * @returns {Promise<Object>} Authenticated profile.
 */
async function authenticateUser() {
  const { auth, signInWithEmailAndPassword } = await import("./firebase-auth.js");
  const { user } = await signInWithEmailAndPassword(
    auth, email.value.trim(), password.value
  );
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
 * @returns {Promise<Object>} User profile.
 */
async function loadUserProfile(uid) {
  const { db, ref, get } = await import("./firebase-auth.js");
  const snapshot = await get(ref(db, `profiles/${uid}`));
  if (!snapshot.exists()) throw new Error("Profile not found.");
  return buildLoginProfile(snapshot.val(), uid);
}

/** Gets a name initial. @param {string} name - Name part. @returns {string} Initial. */
function getLoginInitial(name) {
  return (Array.from(name)[0] || "").toUpperCase();
}

/** Gets initials from a user's name. @param {string} name - Full name. @returns {string} Initials. */
function getLoginInitials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(getLoginInitial).join("");
}

/** Creates a local profile with only required fields. @param {Object} profile - Firebase profile. @param {string} uid - User ID. @returns {Object} Login profile. */
function buildLoginProfile(profile, uid) {
  const name = typeof profile?.name === "string" ? profile.name.trim() : "";
  const address = typeof profile?.email === "string" ? profile.email.trim() : "";
  if (!name || !address) throw new Error("Invalid profile.");
  const initialien = getLoginInitials(name);
  return {
    uid, name, email: address,
    phone: typeof profile.phone === "string" ? profile.phone : "",
    color: typeof profile.color === "string" && /^#[0-9a-f]{6}$/i.test(profile.color) ? profile.color : "#29ABE2",
    initialien, letter: getLoginInitial(initialien),
  };
}

/** Clears the login error messages. */
function clearLoginErrors() {
  showLoginError("email-error", "");
  showLoginError("password-error", "");
}

/** Displays a login validation error. @param {string} id - Error element ID. @param {string} message - Error text. */
function showLoginError(id, message) {
  const error = document.getElementById(id);
  if (!error) return;
  error.textContent = message;
  error.style.display = message ? "flex" : "none";
}

/** Handles failed login attempts. @param {Error} error - Login error. */
function handleLoginFailure(error) {
  console.error("Login failed:", error.message);
  showLoginError("password-error", "Login failed. Please try again.");
}

/** Clears cached data before starting another session. */
function resetLoginCache() {
  clearHeaderSession();
  localStorage.removeItem("contacts");
  saveTasksInLocalStorage({});
}

/** Clears the login form input values. */
function clearLoginFields() {
  if (email) email.value = "";
  if (password) password.value = "";
}

/** Stores the session and opens the summary. @param {Object} user - Session user. */
function loginUser(user) {
  resetLoginCache();
  localStorage.setItem("loggedInUser", JSON.stringify(user));
  clearLoginFields();
  window.location.href = "../HTML/summary.html";
}

/** Starts a local authenticated session or signs out on failure. @param {Object} user - Authenticated user. */
async function finishAuthenticatedLogin(user) {
  try {
    loginUser(user);
  } catch (error) {
    const { auth } = await import("./firebase-auth.js");
    await auth.signOut();
    clearHeaderSession();
    throw error;
  }
}

/**
 * Creates an authenticated guest profile.
 * @param {string} uid - Firebase user ID.
 * @returns {Object} Guest profile.
 */
function createGuestLoginProfile(uid) {
  return {
    uid,
    name: "",
    email: null,
    color: "#95a5a6",
    initialien: "G"
  };
}

/**
 * Starts an authenticated anonymous guest session.
 * @returns {Promise<void>} Guest login operation.
 */
async function guestLogin() {
  if (isLoginPending) return;
  clearLoginErrors();
  setLoginPending(true);
  try {
    const { auth, signInAnonymously } = await import("./firebase-auth.js");
    await auth.authStateReady();
    if (auth.currentUser && !auth.currentUser.isAnonymous) await auth.signOut();
    const credential = await signInAnonymously(auth);
    loginUser(createGuestLoginProfile(credential.user.uid));
  } catch (error) {
    handleLoginFailure(error);
  } finally {
    setLoginPending(false);
  }
}