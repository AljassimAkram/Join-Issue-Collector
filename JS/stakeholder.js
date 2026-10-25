const FIREBASE_URL =
  "https://join-aj-default-rtdb.europe-west1.firebasedatabase.app/";

const MAX_REQUESTS_PER_DAY = 10;

/**
 * Returns today's date as YYYY-MM-DD.
 * @returns {string} Current date key.
 */
function getTodayKey() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Returns the currently stored stakeholder email.
 * @returns {string} User email.
 */
function getCurrentUserEmail() {
  return localStorage.getItem("issueCollectorEmail") || "";
}

/**
 * Converts an email into a Firebase-safe key.
 * @param {string} email - User email.
 * @returns {string} Firebase-safe email key.
 */
function getEmailKey(email) {
  return email
    .trim()
    .toLowerCase()
    .replace(/\./g, "_");
}

/**
 * Builds the Firebase URL for today's counter.
 * @param {string} email - User email.
 * @returns {string} Firebase counter URL.
 */
function getRequestCountUrl(email) {
  const emailKey = getEmailKey(email);
  const today = getTodayKey();

  return `${FIREBASE_URL}issueCollectorUsage/${emailKey}/${today}/count.json`;
}

/**
 * Loads today's request count from Firebase.
 * @returns {Promise<number>} Current daily count.
 */
async function getTodayRequestCount() {
  const email = getCurrentUserEmail();
  if (!email) return 0;

  try {
    return await fetchRequestCount(email);
  } catch (error) {
    console.error("Error loading request count:", error);
    return 0;
  }
}

/**
 * Fetches the request count for an email.
 * @param {string} email - User email.
 * @returns {Promise<number>} Request count.
 */
async function fetchRequestCount(email) {
  const response = await fetch(getRequestCountUrl(email));

  if (!response.ok) {
    throw new Error("Request count could not be loaded");
  }

  return Number(await response.json()) || 0;
}

/**
 * Loads and displays the daily request limit.
 * @returns {Promise<void>}
 */
async function checkDailyLimit() {
  const counter = document.querySelector(".request-counter");
  if (counter) counter.style.visibility = "hidden";

  const count = await getTodayRequestCount();
  updateRequestCounter(count);

  if (counter) counter.style.visibility = "visible";

  if (count >= MAX_REQUESTS_PER_DAY) {
    window.location.href = "./stakeholder-limit.html";
  }
}

/**
 * Updates the request counter in the UI.
 * @param {number} count - Used requests today.
 * @returns {void}
 */
function updateRequestCounter(count) {
  const counter = document.querySelector(".request-counter");
  if (!counter) return;

  counter.innerHTML = `
    <strong>${count} of ${MAX_REQUESTS_PER_DAY}</strong>
    <span>requests used today</span>
  `;
}

document.addEventListener(
  "DOMContentLoaded",
  checkDailyLimit
);