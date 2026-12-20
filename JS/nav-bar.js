const allowedLegalPages = ["privacy-policy", "legal-notice", "help"];

/**
 * Loads a legal document from the user menu and closes the menu.
 * @param {string} htmlPage - Page name without extension.
 * @returns {Promise<void>}
 */
async function loadLegalDocumentUsrMenu(htmlPage) {
  const loaded = await loadLegalDocument(htmlPage);
  const menu = document.getElementById("usr-menu");
  if (loaded && menu && !menu.classList.contains("usr-menu-closed")) {
    toggleUsrMenu();
  }
}

/**
 * Loads the content of an allowed legal page.
 * @param {string} htmlPage - Page name without extension.
 * @returns {Promise<string>} Page content.
 */
async function fetchLegalDocumentContent(htmlPage) {
  if (!allowedLegalPages.includes(htmlPage)) {
    throw new Error("Invalid document.");
  }
  const response = await fetch(`../HTML/${htmlPage}.html`);
  if (!response.ok) throw new Error("Document not found.");
  const html = await response.text();
  const page = new DOMParser().parseFromString(html, "text/html");
  const content = page.getElementById("main-content");
  if (!content) throw new Error("Document content not found.");
  return content.innerHTML;
}

/**
 * Adds the stylesheet required by a legal document.
 * @param {string} htmlPage - Allowed page name.
 */
function loadLegalDocumentStyles(htmlPage) {
  if (!allowedLegalPages.includes(htmlPage)) return;
  const href = `../CSS/${htmlPage}.css`;
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

/**
 * Loads a legal document into the main content area.
 * @param {string} htmlPage - Page name without extension.
 * @returns {Promise<boolean>} Loading result.
 */
async function loadLegalDocument(htmlPage) {
  const container = document.getElementById("main-content");
  if (!container) return false;
  try {
    const content = await fetchLegalDocumentContent(htmlPage);
    loadLegalDocumentStyles(htmlPage);
    container.innerHTML = content;
    return true;
  } catch (error) {
    console.error("Document loading failed:", error);
    alert("Document could not be loaded.");
    return false;
  }
}

/**
 * Reads the local navigation session status.
 * @returns {boolean} Local session exists.
 */
function hasNavigationSession() {
  try {
    const session = JSON.parse(localStorage.getItem("loggedInUser") || "null");
    return Boolean(session && typeof session === "object" && !Array.isArray(session));
  } catch {
    return false;
  }
}

/**
 * Updates an element's navigation classes.
 * @param {string} id - Element ID.
 * @param {boolean} loggedIn - Navigation session status.
 */
function setNavigationState(id, loggedIn) {
  const element = document.getElementById(id);
  if (!element) return;
  element.classList.toggle(`${id}-logged-in`, loggedIn);
  element.classList.toggle(`${id}-logged-out`, !loggedIn);
}

/** Updates the navigation and header according to the local session. */
function inOrOut() {
  const loggedIn = hasNavigationSession();
  const ids = [
    "frame-nav-bar", "menu", "log-in",
    "legal-documents", "header-right"
  ];
  for (const id of ids) {
    setNavigationState(id, loggedIn);
  }
}