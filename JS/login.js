
/**
 * Holt die URL-Parameter und extrahiert den Wert des Parameters "msg".
 * @type {URLSearchParams}
 */
const urlParams = new URLSearchParams(window.location.search);
const msg = urlParams.get("msg");
let msgBox = document.getElementById("msgBox");

/** Überprüft die Anmeldedaten und führt den Login durch. @async */
async function userLogIn() {
  clearLoginErrors();
  await loadAllContacts();
  let user = loadedContacts.find(
    (u) => u.email?.trim().toLowerCase() === email.value.trim().toLowerCase()
  );
  if (!user) {
    return showLoginError("email-error", "User not found. Please check your email.");
  }
  if (user.password !== password.value) {
    return showLoginError("password-error", "Check your email and password. Please try again.");
  }
  loginUser(user);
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

/** Führt den Login-Vorgang für einen Gastbenutzer durch. @async */
async function guestLogin() {
  await fetchAndStoreTasks();
  let guestUser = { name: "", email: null, color: "#95a5a6", initialien: "G" };
  localStorage.setItem("loggedInUser", JSON.stringify(guestUser));
  window.location.href = "../HTML/summary.html";
  getUserLogo();
}
