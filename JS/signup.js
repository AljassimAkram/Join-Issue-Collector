let userNameError = document.getElementById("name-error");
let emailError = document.getElementById("email-error");
let isSignupPending = false;

/** Updates a signup validation message. @param {HTMLElement} element - Error element. @param {boolean} valid - Validation state. @param {string} message - Error text. @returns {boolean} Validation result. */
function setSignupError(element, valid, message) {
  if (element) {
    element.textContent = valid ? "" : message;
    element.style.display = valid ? "none" : "flex";
  }
  return valid;
}

/** Validates all signup fields. @returns {boolean} Valid form. */
function checkSignUp() {
  const nameValid = checkName();
  const emailValid = checkEmail();
  const passwordValid = checkPassword();
  const repeatValid = checkRepeatPassword();
  return nameValid && emailValid && passwordValid && repeatValid;
}

/** Checks the name length. @returns {boolean} Valid name. */
function hasValidSignupName() {
  return (userName?.value.trim().length || 0) >= 2;
}

/** Validates the name field. @returns {boolean} Valid name. */
function checkName() {
  return setSignupError(userNameError, hasValidSignupName(),
    "Please enter your name (at least 2 characters).");
}

/** Validates the email field. @returns {boolean} Valid email. */
function checkEmail() {
  return setSignupError(emailError, isValidEmail(email?.value),
    "Please enter a valid email address.");
}

/** Checks the password length. @returns {boolean} Valid password. */
function hasValidSignupPassword() {
  return (password?.value.length || 0) >= 8;
}

/** Validates the password field. @returns {boolean} Valid password. */
function checkPassword() {
  return setSignupError(passwordError, hasValidSignupPassword(),
    "Password must have at least 8 characters.");
}

/** Checks whether the passwords match. @returns {boolean} Matching passwords. */
function doSignupPasswordsMatch() {
  return Boolean(password?.value) && password.value === repeatPassword?.value;
}

/** Validates the repeated password field. @returns {boolean} Matching passwords. */
function checkRepeatPassword() {
  return setSignupError(repeatPasswordError, doSignupPasswordsMatch(),
    "Your passwords don't match. Please try again.");
}

/** Checks the email format. @param {string} email - Email address. @returns {boolean} Valid email. */
function isValidEmail(email) {
  if (typeof email !== "string") return false;
  const pattern = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
  return pattern.test(email.trim());
}

/** Checks the privacy policy checkbox. @returns {boolean} Consent state. */
function hasSignupConsent() {
  return Boolean(document.getElementById("checkbox")?.checked);
}

/** Checks whether the signup button can be enabled. @returns {boolean} Form state. */
function canSubmitSignup() {
  return !isSignupPending && hasValidSignupName() &&
    isValidEmail(email?.value) && hasValidSignupPassword() &&
    doSignupPasswordsMatch() && hasSignupConsent();
}

/** Updates the signup button state. */
function allowSignup() {
  const signupBtn = document.getElementById("signup");
  if (!signupBtn) return;
  const allowed = canSubmitSignup();
  signupBtn.classList.toggle("signup-active", allowed);
  signupBtn.disabled = !allowed;
}

/** Validates the signup submission and consent. @returns {boolean} Valid submission. */
function validateSignupSubmission() {
  if (!checkSignUp()) return false;
  if (!hasSignupConsent()) {
    alert("Please accept the Privacy Policy.");
    return false;
  }
  return true;
}

/** Registers a user while preventing duplicate submissions. @returns {Promise<void>} Signup operation. */
async function addUser() {
  if (isSignupPending || !validateSignupSubmission()) return;
  isSignupPending = true;
  allowSignup();
  try {
    await registerFirebaseUser(userName.value.trim(), email.value.trim(), password.value);
    clearSignupFields();
    signUpMsg();
  } catch (error) {
    handleSignupFailure(error);
    isSignupPending = false;
    allowSignup();
  }
}

/** Clears the previous local session. */
function clearSignupSession() {
  localStorage.removeItem("currentUser");
  localStorage.removeItem("loggedInUser");
}

/** Creates an account and saves its profile. @param {string} name - Name. @param {string} address - Email address. @param {string} secret - Password. @returns {Promise<void>} Registration operation. */
async function registerFirebaseUser(name, address, secret) {
  const { auth, createUserWithEmailAndPassword } = await import("./firebase-auth.js");
  const { user } = await createUserWithEmailAndPassword(auth, address, secret);
  try {
    clearSignupSession();
    await postUser({ uid: user.uid, name });
  } catch (error) {
    await rollbackSignupAccount(user, auth);
    throw error;
  }
  await signOutAfterSignup(auth);
}

/**
 * Saves the authenticated user's profile and board contact together.
 * @param {Object} newUser - Profile with UID and name.
 * @returns {Promise<void>} Profile and contact save operation.
 */
async function postUser(newUser) {
  const { auth, db, ref, update } = await import("./firebase-auth.js");
  const user = auth.currentUser;
  if (!user || user.uid !== newUser.uid) {
    throw new Error("No matching Firebase session.");
  }
  const profile = {
    name: newUser.name, email: user.email, phone: "", color: "#29ABE2",
  };
  await update(ref(db), {
    [`profiles/${user.uid}`]: profile,
    [`boardContacts/${user.uid}`]: { ...profile, email: user.email.toLowerCase() },
  });
}

/** Attempts to remove a newly created account after a failed profile save. @param {Object} user - Newly created Firebase user. @param {Object} auth - Firebase Auth instance. */
async function rollbackSignupAccount(user, auth) {
  try {
    await user.delete();
  } catch (error) {
    console.error("New account cleanup failed:", error);
    if (auth.currentUser?.uid === user.uid) await signOutAfterSignup(auth);
    const cleanupError = new Error("Account cleanup failed.");
    cleanupError.code = "signup/cleanup-failed";
    throw cleanupError;
  }
}

/** Signs out the newly registered user. @param {Object} auth - Firebase Auth instance. */
async function signOutAfterSignup(auth) {
  try {
    await auth.signOut();
  } catch (error) {
    console.warn("Signup sign-out failed:", error);
  }
}

/** Returns a user-facing signup error. @param {Error} error - Registration error. @returns {string} Error message. */
function getSignupErrorMessage(error) {
  if (error.code === "signup/cleanup-failed") {
    return "The account was created but could not be completed. Please contact support before retrying.";
  }
  if (error.code === "auth/weak-password") {
    return "Password does not meet the required security policy.";
  }
  if (error.code === "auth/email-already-in-use") {
    return "Registration failed. Please try logging in or use another email.";
  }
  return "Registration failed. Please try again.";
}

/** Displays a registration error. @param {Error} error - Registration error. */
function handleSignupFailure(error) {
  console.error("Registration failed:", error);
  alert(getSignupErrorMessage(error));
}

/** Clears signup inputs after successful registration. */
function clearSignupFields() {
  for (const field of [email, password, userName, repeatPassword]) {
    if (field) field.value = "";
  }
  const checkbox = document.getElementById("checkbox");
  if (checkbox) checkbox.checked = false;
  allowSignup();
}

/** Redirects to the welcome page after registration. */
function redirectAfterSignup() {
  const msgContainer = document.getElementById("signup-msg");
  if (msgContainer) msgContainer.style.display = "none";
  window.location.href = "../index.html";
}

/** Shows registration success and redirects after two seconds. */
function signUpMsg() {
  const msgContainer = document.getElementById("signup-msg");
  if (msgContainer) msgContainer.style.display = "flex";
  setTimeout(redirectAfterSignup, 2000);
}