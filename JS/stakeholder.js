const FIREBASE_URL =
  "https://join-aj-default-rtdb.europe-west1.firebasedatabase.app/";

const MAX_REQUESTS_PER_DAY = 10;
const REQUEST_COUNTER_TIMEOUT = 10000;

/**
 * Returns the current date in the Europe/Berlin time zone.
 * @returns {string} Date in YYYY-MM-DD format.
 */
function getTodayKey() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Gets the stored stakeholder email.
 * @returns {string} Email address.
 */
function getCurrentUserEmail() {
  try {
    return localStorage.getItem("issueCollectorEmail") || "";
  } catch {
    return "";
  }
}

/**
 * Creates a legacy Firebase-compatible email key.
 * @param {string} email - Email address.
 * @returns {string} Sanitized key.
 */
function getEmailKey(email) {
  if (typeof email !== "string") return "";
  return email.trim().toLowerCase().replace(/[.$#\[\]/\x00-\x1f\x7f]/g, "_");
}

/**
 * Builds the individual daily request counter URL.
 * @returns {string} Counter URL.
 */
function getRequestCountUrl() {
  const userId = getRequestUserId();
  return `${FIREBASE_URL}issueCollectorUsage/${getTodayKey()}/${userId}/count.json`;
}

/**
 * Checks whether a request count is valid.
 * @param {unknown} count - Counter value.
 * @returns {boolean} Valid counter.
 */
function isValidRequestCount(count) {
  return Number.isSafeInteger(count) && count >= 0;
}

/**
 * Parses the counter returned by Firebase.
 * @param {unknown} value - Firebase counter value.
 * @returns {number} Valid request count.
 */
function parseRequestCount(value) {
  if (value === null) return 0;
  const count = typeof value === "string" && /^\d+$/.test(value)
    ? Number(value) : value;
  if (!isValidRequestCount(count)) {
    throw new Error("Invalid request counter.");
  }
  return count;
}

/**
 * Loads the global daily request count.
 * @returns {Promise<number|null>} Daily count or null on failure.
 */
async function getTodayRequestCount() {
  try {
    return await fetchRequestCount();
  } catch (error) {
    console.error("Error loading request count:", error);
    return null;
  }
}

/**
 * Fetches the daily counter without using cached responses.
 * @returns {Promise<number>} Current request count.
 */
async function fetchRequestCount() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_COUNTER_TIMEOUT);
  try {
    const response = await fetch(getRequestCountUrl(), {
      cache: "no-store", signal: controller.signal,
    });
    if (!response.ok) throw new Error("Request count could not be loaded.");
    return parseRequestCount(await response.json());
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Updates the counter visibility.
 * @param {boolean} visible - Visibility state.
 */
function setRequestCounterVisibility(visible) {
  const counter = document.querySelector(".request-counter");
  if (counter) counter.style.visibility = visible ? "visible" : "hidden";
}

/**
 * Loads the request count and checks the daily limit.
 * @returns {Promise<void>} Counter update.
 */
async function checkDailyLimit() {
  setRequestCounterVisibility(false);
  const count = await getTodayRequestCount();
  updateRequestCounter(count);
  setRequestCounterVisibility(true);
  if (isValidRequestCount(count) && count >= MAX_REQUESTS_PER_DAY) {
    window.location.href = "./stakeholder-limit.html";
  }
}

/**
 * Updates the daily request counter.
 * @param {number|null} count - Used requests or loading failure.
 */
function updateRequestCounter(count) {
  const counter = document.querySelector(".request-counter");
  if (!counter) return;
  if (!isValidRequestCount(count)) {
    counter.textContent = "Request counter unavailable";
    return;
  }
  const value = document.createElement("strong");
  const label = document.createElement("span");
  value.textContent = `${count} of ${MAX_REQUESTS_PER_DAY}`;
  label.textContent = "requests used today";
  counter.replaceChildren(value, document.createTextNode(" "), label);
}

document.addEventListener("DOMContentLoaded", checkDailyLimit);