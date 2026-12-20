const deletingContactIds = new Set();

/** Normalizes an email address. @param {string} email - Email address. @returns {string} Normalized email. */
function normalizeContactEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

/** Removes duplicate contacts by email from the local list. */
function removeDuplicateContacts() {
  const emails = new Set();
  const uniqueContacts = [];
  for (const contact of loadedContacts) {
    if (keepUniqueContact(contact, emails)) uniqueContacts.push(contact);
  }
  loadedContacts = uniqueContacts;
  saveContactsToLocalStorage();
}

/** Checks whether a contact email is unique. @param {Object} contact - Contact. @param {Set<string>} emails - Known emails. @returns {boolean} Unique contact. */
function keepUniqueContact(contact, emails) {
  if (!contact) return false;
  const email = normalizeContactEmail(contact.email);
  if (!email) return true;
  if (emails.has(email)) return false;
  emails.add(email);
  return true;
}

/** Renders all contacts and checks the contact URL. */
function renderContacts() {
  removeDuplicateContacts();
  const contentRef = document.getElementById("contacts");
  if (!contentRef) return;
  prepareContactList(contentRef);
  renderContactList(contentRef);
  renderContactDetailPage();
  openContactFromUrl();
}

/** Clears the list and sorts contacts. @param {HTMLElement} contentRef - Contact list. */
function prepareContactList(contentRef) {
  contentRef.innerHTML = "";
  loadedContacts.sort(compareContactNames);
}

/** Compares contact names alphabetically. @param {Object} first - First contact. @param {Object} second - Second contact. @returns {number} Sort order. */
function compareContactNames(first, second) {
  return String(first.name ?? "").localeCompare(String(second.name ?? ""));
}

/** Renders the contact list. @param {HTMLElement} contentRef - Contact list. */
function renderContactList(contentRef) {
  let currentLetter = "";
  for (const [index, contact] of loadedContacts.entries()) {
    currentLetter = renderContact(contact, index, currentLetter, contentRef);
  }
}

/** Renders a contact in its letter group. @param {Object} contact - Contact. @param {number} index - Contact index. @param {string} currentLetter - Current letter. @param {HTMLElement} contentRef - Contact list. @returns {string} Group letter. */
function renderContact(contact, index, currentLetter, contentRef) {
  const letter = updateCurrentLetter(contact.name, currentLetter, contentRef);
  renderContactGroup(contact, letter, index);
  return letter;
}

/** Creates a letter group if needed. @param {string} name - Contact name. @param {string} currentLetter - Current letter. @param {HTMLElement} contentRef - Contact list. @returns {string} Group letter. */
function updateCurrentLetter(name, currentLetter, contentRef) {
  const firstLetter = getInitial(String(name ?? "").trim()) || "#";
  const group = document.getElementById(`contact-container-${firstLetter}`);
  if (!group) {
    contentRef.insertAdjacentHTML("beforeend", renderCurrentLetter(firstLetter));
  }
  return firstLetter;
}

/** Returns contact initials with a fallback. @param {Object} contact - Contact. @returns {string} Initials. */
function getContactDisplayInitials(contact) {
  if (contact.initialien) return String(contact.initialien).toUpperCase();
  const [first, second] = String(contact.name ?? "").trim().split(/\s+/);
  return getInitial(first) + getInitial(second);
}

/** Renders a contact inside its group. @param {Object} contact - Contact. @param {string} currentLetter - Group letter. @param {number} index - Contact index. */
function renderContactGroup(contact, currentLetter, index) {
  const group = document.getElementById(`contact-container-${currentLetter}`);
  if (!group) return;
  const initials = getContactDisplayInitials(contact);
  group.insertAdjacentHTML("beforeend", renderCurrentContacts(index, initials));
}

/** Applies random colors to contact avatars. */
function addBackgrounds() {
  const avatars = document.querySelectorAll(".contact-avatar");
  for (const avatar of avatars) {
    avatar.style.backgroundColor = getRandomColor();
  }
}

/** Returns a random contact color. @returns {string} Contact color. */
function getRandomColor() {
  const colors = getContactColors();
  return colors[Math.floor(Math.random() * colors.length)];
}

/** Returns the contact color palette. @returns {string[]} Contact colors. */
function getContactColors() {
  return [
    "#6A8EAE", "#F4A261", "#2A9D8F", "#E76F51", "#264653",
    "#A2678A", "#457B9D", "#D4A373", "#8A817C", "#BC6C25"
  ];
}

/** Checks for an existing email address. @param {string} email - Email address. @param {number} excludeIndex - Ignored contact index. @returns {boolean} Duplicate email. */
function contactEmailExists(email, excludeIndex = -1) {
  const value = normalizeContactEmail(email);
  if (!value) return false;
  for (const [index, contact] of loadedContacts.entries()) {
    if (index !== excludeIndex && normalizeContactEmail(contact?.email) === value) {
      return true;
    }
  }
  return false;
}

/** Shows a duplicate email error. @param {string} errorId - Error element ID. */
function showDuplicateEmailError(errorId) {
  setValidationError(errorId, false, "This email already exists.");
}

/** Updates a validation message. @param {string} id - Error element ID. @param {boolean} valid - Validation state. @param {string} message - Error text. */
function setValidationError(id, valid, message) {
  const error = document.getElementById(id);
  if (error) error.textContent = valid ? "" : message;
}

/** Validates an optional phone number. @param {string} phone - Phone number. @returns {boolean} Valid phone number. */
function isPhoneValid(phone) {
  if (typeof phone !== "string") return false;
  const value = phone.trim();
  if (value === "") return true;
  const allowed = /^\+?[\d\s()-]+$/;
  const digits = (value.match(/\d/g) || []).length;
  return allowed.test(value) && digits >= 8 && digits <= 15;
}

/** Capitalizes a contact name. @param {string} name - Contact name. @returns {string} Formatted name. */
function capitalizeContactName(name) {
  return String(name ?? "").trim().split(/\s+/).map(capitalizeWord).join(" ");
}

/** Capitalizes one word. @param {string} word - Word. @returns {string} Capitalized word. */
function capitalizeWord(word) {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

/** Returns the first letter. @param {string} name - Name. @returns {string} Uppercase initial. */
function getInitial(name) {
  return (Array.from(String(name ?? ""))[0] || "").toUpperCase();
}

/** Removes a deleted contact locally and closes its overlays. @param {string} contactId - Contact ID. */
function finishContactDeletion(contactId) {
  loadedContacts = loadedContacts.filter((contact) => contact?.id !== contactId);
  saveContactsToLocalStorage();
  const overlay = document.getElementById("edit-contact-details-overlay-id");
  overlay?.classList.add("d-none");
  renderContacts();
  closeContactDetailsOverlay();
}

/** Deletes a contact from Firebase and local storage. @param {number} index - Contact index. */
async function deleteContact(index) {
  const id = loadedContacts[index]?.id;
  if (!id || deletingContactIds.has(id)) return;
  deletingContactIds.add(id);
  try {
    await removeBoardContact(id);
    finishContactDeletion(id);
  } catch (error) {
    alert("Contact deletion failed: " + error.message);
  } finally {
    deletingContactIds.delete(id);
  }
}