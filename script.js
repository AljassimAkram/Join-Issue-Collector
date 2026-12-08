const BASE_URL =
  "https://join-aj-default-rtdb.europe-west1.firebasedatabase.app/";
const TASKS_PROJECT_ID = "-OHEHGcS4ouKKz4lJ0nr";
let loadedContacts = [];
let loadedTasks = [];
let allTasks = {};
let email = document.getElementById("email");
let password = document.getElementById("password");
let userName = document.getElementById("name");
let repeatPassword = document.getElementById("repeat-password");
let repeatPasswordError = document.getElementById("repeat-password-error");
let passwordError = document.getElementById("password-error");
let showPasswordImg = document.getElementById("show-password-img");
let showRepeatPasswordImg = document.getElementById("show-repeat-password-img");
let regardsUser = document.getElementById("regardsUser");
let colors = [
  "#007bff",
  "#ffa500",
  "#800080",
  "#d8bfd8",
  "#ff69b4",
  "#28a745",
  "#ff6347",
  "#20b2aa",
];
let isPasswordVisible = false;
let isRepeatPasswordVisible = false;

/** Initialisiert die Seite, indem alle erforderlichen Inhalte geladen werden. Lädt Kontakte, Benutzerlogo und überprüft den Status des Benutzers. @async */
async function init() {
  await includeHTML();
  await loadAllContacts();
  getUserLogo();
  inOrOut();
}

/** Überprüft, ob der Benutzer eingeloggt ist. Wenn ja, wird die `init`-Funktion aufgerufen, andernfalls wird der Benutzer zur Login-Seite weitergeleitet. */
function userCheck() {
  let status = JSON.parse(localStorage.getItem("loggedInUser"));
  if (status) {
    init();
  } else {
    window.location.href = "../index.html";
  }
}

/** Lädt alle Kontakte aus dem lokalen Speicher oder von der Firebase-Datenbank. Wenn keine Kontakte im lokalen Speicher vorhanden sind, werden sie aus der Datenbank geladen. @async @param {string} [path=""] - Der Pfad zu den Kontakten in der Datenbank. */
async function loadAllContacts() {
  try {
    const response = await fetch(`${BASE_URL}users.json`);
    if (!response.ok) {
      throw new Error(`Users konnten nicht geladen werden: ${response.status}`);
    }

    const users = await response.json();
    loadedContacts = users ? Object.values(users).map(formatContact) : [];

    if (typeof saveContactsToLocalStorage === "function") {
      saveContactsToLocalStorage();
    }
    if (typeof renderContacts === "function") {
      renderContacts();
    }
  } catch (error) {
    console.error("Fehler beim Laden der Kontakte:", error);
  }
}

/**
 * Formats a contact object without sensitive credentials.
 * @param {Object} x - The contact object.
 * @returns {Object} The formatted contact.
 */
function formatContact(x) {
  const [firstName, lastName] = x.name.trim().split(/\s+/);
  return {
    color: x.color, name: x.name,
    email: x.email, phone: x.phone,
    letter: firstName[0].toUpperCase(),
    initialien: firstName[0] + (lastName ? lastName[0] : ""),
  };
}

/**
 * Loads project tasks for authenticated users only.
 * @returns {Promise<void>}
 */
async function fetchAndStoreTasks() {
  try {
    const firebase = await getTaskFirebase();
    if (!firebase) return;
    const path = `tasks/${TASKS_PROJECT_ID}`;
    const snapshot = await firebase.get(firebase.ref(firebase.db, path));
    saveTasksInLocalStorage(snapshot.val() || {});
  } catch (error) {
    console.error("Firebase loading failed:", error);
  }
}

/** Speichert Aufgaben im lokalen Speicher. @param {Array} loadedTasks - Die geladenen Aufgaben. */
function saveTasksInLocalStorage(projectTasks) {
  localStorage.setItem("triage", JSON.stringify(projectTasks.triage || []));
  localStorage.setItem("todo", JSON.stringify(projectTasks.todo || []));
  localStorage.setItem(
    "in-progress",
    JSON.stringify(projectTasks.inProgress || []),
  );
  localStorage.setItem(
    "await-feedback",
    JSON.stringify(projectTasks.awaitFeedback || []),
  );
  localStorage.setItem("done", JSON.stringify(projectTasks.done || []));
}

/** Dokumentiert die Funktion getFirebaseColumnName. */
function getFirebaseColumnName(columnId) {
  const columnNames = {
    triage: "triage",
    todo: "todo",
    "in-progress": "inProgress",
    "await-feedback": "awaitFeedback",
    done: "done",
  };
  return columnNames[columnId];
}

/** Dokumentiert die Funktion saveColumnToFirebase. */
/**
 * Returns Firebase services for an authenticated user.
 * @returns {Promise<Object|null>} Firebase services or null.
 */
async function getTaskFirebase() {
  const session = JSON.parse(localStorage.getItem("loggedInUser") || "null");
  if (!session?.uid) return null;
  const firebase = await import("./JS/firebase-auth.js");
  await firebase.auth.authStateReady();
  if (firebase.auth.currentUser?.uid !== session.uid) {
    throw new Error("No matching Firebase session.");
  }
  return firebase;
}

/**
 * Saves a task column for authenticated users only.
 * @param {string} columnId - Local column identifier.
 * @returns {Promise<void>}
 */
async function saveColumnToFirebase(columnId) {
  try {
    const firebase = await getTaskFirebase();
    if (!firebase) return;
    const column = getFirebaseColumnName(columnId);
    const tasks = JSON.parse(localStorage.getItem(columnId)) || [];
    await firebase.set(firebase.ref(firebase.db, `tasks/${TASKS_PROJECT_ID}/${column}`), tasks);
  } catch (error) { console.error("Firebase save failed:", error); }
}

/** Ändert das Symbol zum Anzeigen des Passworts, je nachdem, ob das Passwort-Feld gefüllt ist oder nicht. */
function changePasswordImg() {
  if (password && password.value) {
    showPasswordImg.src = isPasswordVisible
      ? "../Assets/visibility.png"
      : "../Assets/visibility_off.png";
    showPasswordImg.style.cursor = "pointer";
  } else if (showPasswordImg) {
    showPasswordImg.src = "../Assets/lock.png";
    showPasswordImg.style.cursor = "default";
  }
}

/** Ändert das Symbol zum Anzeigen des wiederholten Passworts, je nachdem, ob das Passwort-Feld gefüllt ist oder nicht. */
function changeRepeatPasswordImg() {
  if (repeatPassword && repeatPassword.value) {
    showRepeatPasswordImg.src = isRepeatPasswordVisible
      ? "../Assets/visibility.png"
      : "../Assets/visibility_off.png";
    showRepeatPasswordImg.style.cursor = "pointer";
  } else if (showRepeatPasswordImg) {
    showRepeatPasswordImg.src = "../Assets/lock.png";
    showRepeatPasswordImg.style.cursor = "default";
  }
}

/** Zeigt das Passwort an oder versteckt es basierend auf dem aktuellen Zustand des Passwort-Felds. */
function showPassword() {
  if (password && password.value.length >= 1) {
    isPasswordVisible = !isPasswordVisible;
    password.type = isPasswordVisible ? "text" : "password";
    showPasswordImg.src = isPasswordVisible
      ? "../Assets/visibility.png"
      : "../Assets/visibility_off.png";
  }
}

/** Zeigt das wiederholte Passwort an oder versteckt es basierend auf dem aktuellen Zustand des Wiederholungs-Passwort-Felds. */
function showRepeatPassword() {
  if (repeatPassword && repeatPassword.value.length >= 1) {
    isRepeatPasswordVisible = !isRepeatPasswordVisible;
    repeatPassword.type = isRepeatPasswordVisible ? "text" : "password";
    showRepeatPasswordImg.src = isRepeatPasswordVisible
      ? "../Assets/visibility.png"
      : "../Assets/visibility_off.png";
  }
}

/** Lädt HTML-Dateien, die in der Seite eingebunden werden sollen, asynchron. @async */
async function includeHTML() {
  let includeElements = document.querySelectorAll("[w3-include-html]");
  for (let i = 0; i < includeElements.length; i++) {
    const element = includeElements[i];
    file = element.getAttribute("w3-include-html");
    let resp = await fetch(file);
    if (resp.ok) {
      element.innerHTML = await resp.text();
    } else {
      element.innerHTML = "Page not found";
    }
  }
}

/** Lädt den Inhalt einer Seite in das Haupt-Element der Seite. @async @param {string} page - Der Name der Seite, die geladen werden soll. */
async function loadContent(page) {
  console.log(page);
  let element = document.getElementById("main-content");
  let resp = await fetch("./HTML/" + page + ".html");
  if (resp.ok) {
    element.innerHTML = await resp.text();
  } else {
    element.innerHTML = "Page not found";
  }
}

/** Ruft das Benutzerlogo ab und zeigt es an. */
function getUserLogo() {
  let userLogo = document.getElementById("user-button");
  let user = JSON.parse(localStorage.getItem("loggedInUser"));
  if (!user) {
    return;
  }
  let initials = user.initialien;
  let color = user.color || "#3498db";
  if (userLogo) {
    userLogo.innerHTML = renderUserLogo(initials, color, user);
  }
}

/**
 * Versteckt das Animationselement nach einer kurzen Verzögerung, wenn es noch nicht angezeigt wurde.
 */
document.addEventListener("DOMContentLoaded", () => {
  const isAnimationShown = localStorage.getItem("welcomeAnimationShown");
  const animationDiv = document.getElementById("animation");
  if (!animationDiv) {
    return;
  }
  if (!isAnimationShown) {
    setTimeout(() => {
      animationDiv.style.display = "none";
      localStorage.setItem("welcomeAnimationShown", "true");
    }, 2000);
  } else {
    animationDiv.style.display = "none";
  }
});

/**
 * Überprüft die Fenstergröße und ändert die Anzeige des mobilen Elements.
 * @event window#resize
 * @listens window#resize
 */
document.addEventListener("DOMContentLoaded", () => {
  let isMobile = window.innerWidth <= 830;
  let isAnimationShowSummary = localStorage.getItem(
    "welcomeAnimationShowSummary",
  );
  let regardDiv = document.getElementById("regardsUserMobile");
  if (!regardDiv) {
    return;
  }
  if (isMobile) {
    if (!isAnimationShowSummary) {
      setTimeout(() => {
        regardDiv.style.display = "none";
        localStorage.setItem("welcomeAnimationShowSummary", "true");
      }, 2000);
    } else {
      regardDiv.style.display = "none";
    }
  }
});

/** Fügt einen Klick-Effekt zu einem Element hinzu. @param {string} elementId - Die ID des Elements, das den Klick-Effekt erhalten soll. */
function addClickEffect(elementId) {
  let element = document.getElementById(elementId);
  if (element) {
    element.addEventListener("mousedown", () => {
      element.classList.add("color-on-click");
    });
    element.addEventListener("mouseup", () => {
      element.classList.remove("color-on-click");
    });
    element.addEventListener("mouseleave", () => {
      element.classList.remove("color-on-click");
    });
  }
}

addClickEffect("login-click-privacy");
addClickEffect("login-click-legal");

/** Überprüft, ob ein Benutzer eingeloggt ist. Wenn nicht, wird der Benutzer zur Login-Seite weitergeleitet. */
function checkIfLoggedIn() {
  let loggedUser = localStorage.getItem("loggedInUser");
  console.log(loggedUser);
  if (!loggedUser) {
    window.location.href = "/index.html";
  }
}

/** Dokumentiert die Funktion startWelcomeAnimation. */
function startWelcomeAnimation() {
  const animation = document.getElementById("animation");
  if (!animation) return;
  animation.style.display = "flex";
}
window.addEventListener("load", startWelcomeAnimation);

/**
 * Resets the last request email on a fresh start.
 * @returns {void}
 */
function resetIssueCollectorEmail() {
  localStorage.removeItem("issueCollectorEmail");
}

document.addEventListener(
  "DOMContentLoaded",
  resetIssueCollectorEmail
);