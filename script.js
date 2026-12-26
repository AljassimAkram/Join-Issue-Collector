const BASE_URL =
  "https://join-aj-default-rtdb.europe-west1.firebasedatabase.app/";
const TASKS_PROJECT_ID = "-OHEHGcS4ouKKz4lJ0nr";
const BOARD_COLUMNS = [
  "triage",
  "todo",
  "in-progress",
  "await-feedback",
  "done",
];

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

/**
 * Initializes the page and loads the required content.
 * @returns {Promise<void>}
 */
async function init() {
  await includeHTML();
  await loadAllContacts();
  getUserLogo();
  inOrOut();
}

/**
 * Checks the user session and initializes the page.
 * @returns {void}
 */
function userCheck() {
  let status = JSON.parse(localStorage.getItem("loggedInUser"));
  if (status) {
    init();
  } else {
    window.location.href = "../index.html";
  }
}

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
 * Updates the password visibility icon.
 * @returns {void}
 */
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

/**
 * Updates the repeated password visibility icon.
 * @returns {void}
 */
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

/**
 * Toggles password visibility.
 * @returns {void}
 */
function showPassword() {
  if (password && password.value.length >= 1) {
    isPasswordVisible = !isPasswordVisible;
    password.type = isPasswordVisible ? "text" : "password";
    showPasswordImg.src = isPasswordVisible
      ? "../Assets/visibility.png"
      : "../Assets/visibility_off.png";
  }
}

/**
 * Toggles repeated password visibility.
 * @returns {void}
 */
function showRepeatPassword() {
  if (repeatPassword && repeatPassword.value.length >= 1) {
    isRepeatPasswordVisible = !isRepeatPasswordVisible;
    repeatPassword.type = isRepeatPasswordVisible ? "text" : "password";
    showRepeatPasswordImg.src = isRepeatPasswordVisible
      ? "../Assets/visibility.png"
      : "../Assets/visibility_off.png";
  }
}

/**
 * Loads external HTML content into include elements.
 * @returns {Promise<void>}
 */
async function includeHTML() {
  const elements = document.querySelectorAll("[w3-include-html]");
  for (const element of elements) {
    const file = element.getAttribute("w3-include-html");
    const response = await fetch(file);
    element.innerHTML = response.ok
      ? await response.text()
      : "Page not found";
  }
}

/**
 * Loads a page into the main content element.
 * @param {string} page - Page name.
 * @returns {Promise<void>}
 */
async function loadContent(page) {
  const element = document.getElementById("main-content");
  const response = await fetch("./HTML/" + page + ".html");
  element.innerHTML = response.ok
    ? await response.text()
    : "Page not found";
}

/**
 * Displays the current user's logo.
 * @returns {void}
 */
function getUserLogo() {
  const userLogo = document.getElementById("user-button");
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  if (!user || !userLogo) return;
  const initials = user.initialien;
  const color = user.color || "#3498db";
  userLogo.innerHTML = renderUserLogo(initials, color, user);
}

/**
 * Controls the initial welcome animation.
 * @returns {void}
 */
function handleWelcomeAnimation() {
  const animation = document.getElementById("animation");
  if (!animation) return;
  if (localStorage.getItem("welcomeAnimationShown")) {
    animation.style.display = "none";
    return;
  }
  setTimeout(hideWelcomeAnimation, 6000, animation);
}

/**
 * Hides the welcome animation.
 * @param {HTMLElement} animation - Animation element.
 */
function hideWelcomeAnimation(animation) {
  animation.style.display = "none";
}

/**
 * Controls the initial welcome animation.
 * @returns {void}
 */
function handleWelcomeAnimation() {
  const animation = document.getElementById("animation");
  if (!animation) return;
  setTimeout(hideWelcomeAnimation, 6000, animation);
}

/**
 * Controls the mobile welcome animation.
 * @returns {void}
 */
function handleMobileWelcome() {
  const element = document.getElementById("regardsUserMobile");
  if (!element || window.innerWidth > 830) return;
  if (localStorage.getItem("welcomeAnimationShowSummary")) {
    element.style.display = "none";
    return;
  }
  setTimeout(hideMobileWelcome, 6000, element);
}

/**
 * Hides the mobile welcome animation and stores its state.
 * @param {HTMLElement} element - Mobile welcome element.
 * @returns {void}
 */
function hideMobileWelcome(element) {
  element.style.display = "none";
  localStorage.setItem("welcomeAnimationShowSummary", "true");
}

/**
 * Registers click effects for an element.
 * @param {string} elementId - Target element ID.
 * @returns {void}
 */
function addClickEffect(elementId) {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.addEventListener("mousedown", addClickStyle);
  element.addEventListener("mouseup", removeClickStyle);
  element.addEventListener("mouseleave", removeClickStyle);
}

/**
 * Adds the active click style.
 * @param {MouseEvent} event - Mouse event.
 * @returns {void}
 */
function addClickStyle(event) {
  event.currentTarget.classList.add("color-on-click");
}

/**
 * Removes the active click style.
 * @param {MouseEvent} event - Mouse event.
 * @returns {void}
 */
function removeClickStyle(event) {
  event.currentTarget.classList.remove("color-on-click");
}

/**
 * Redirects visitors without a stored user session.
 * @returns {void}
 */
function checkIfLoggedIn() {
  const loggedUser = localStorage.getItem("loggedInUser");
  if (!loggedUser) {
    window.location.href = "/index.html";
  }
}

/**
 * Displays the welcome animation if it has not been shown.
 * @returns {void}
 */
function startWelcomeAnimation() {
  const animation = document.getElementById("animation");
  if (!animation || localStorage.getItem("welcomeAnimationShown")) return;
  animation.style.display = "flex";
}

/**
 * Resets the last request email on a fresh start.
 * @returns {void}
 */
function resetIssueCollectorEmail() {
  localStorage.removeItem("issueCollectorEmail");
}

document.addEventListener("DOMContentLoaded", handleWelcomeAnimation);
document.addEventListener("DOMContentLoaded", handleMobileWelcome);
document.addEventListener("DOMContentLoaded", resetIssueCollectorEmail);

window.addEventListener("load", startWelcomeAnimation);

addClickEffect("login-click-privacy");
addClickEffect("login-click-legal");