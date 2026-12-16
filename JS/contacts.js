
/**
 * Removes duplicate contacts by email.
 */
function removeDuplicateContacts() {
  const emails = new Set();
  loadedContacts = loadedContacts.filter((contact) =>
    keepUniqueContact(contact, emails)
  );
  saveContactsToLocalStorage();
}

/**
 * Checks if contact email is unique.
 */
function keepUniqueContact(contact, emails) {
  const email = contact.email?.trim().toLowerCase();
  if (!email) return true;
  if (emails.has(email)) return false;
  emails.add(email);
  return true;
}

/**
 * Renders all contacts.
 */
function renderContacts() {
  removeDuplicateContacts();
  const contentRef = document.getElementById("contacts");
  if (!contentRef) return;
  prepareContactList(contentRef);
  renderContactList(contentRef);
  renderContactDetailPage();
  openContactFromUrl();
}

/**
 * Prepares the contact list.
 */
function prepareContactList(contentRef) {
  contentRef.innerHTML = "";
  loadedContacts.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Renders contact list.
 */
function renderContactList(contentRef) {
  let currentLetter = "";
  loadedContacts.forEach((contact, index) => {
    currentLetter = renderContact(
      contact, index, currentLetter, contentRef
    );
  });
}

/**
 * Renders one contact.
 */
function renderContact(contact, index, currentLetter, contentRef) {
  const letter = updateCurrentLetter(
    contact.name, currentLetter, contentRef
  );
  renderContactGroup(contact, letter, index);
  return letter;
}

/**
 * Updates current letter group.
 */
function updateCurrentLetter(name, currentLetter, contentRef) {
  const firstLetter = name.slice(0, 1).toUpperCase();
  if (firstLetter === currentLetter) return currentLetter;
  contentRef.innerHTML += renderCurrentLetter(firstLetter);
  return firstLetter;
}

/**
 * Renders contact inside letter group.
 */
function renderContactGroup(contact, currentLetter, index) {
  const group = document.getElementById(
    `contact-container-${currentLetter}`
  );
  if (!group) return;
  const initials = contact.initialien.toUpperCase();
  group.innerHTML += renderCurrentContacts(index, initials);
}

/**
 * Adds colors to avatars.
 */
function addBackgrounds() {
  const avatars = document.querySelectorAll(".contact-avatar");
  avatars.forEach((avatar) => {
    avatar.style.backgroundColor = getRandomColor();
  });
}

/**
 * Returns a random contact color.
 */
function getRandomColor() {
  const colors = getContactColors();
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Returns contact colors.
 */
function getContactColors() {
  return [
    "#6A8EAE", "#F4A261", "#2A9D8F", "#E76F51", "#264653",
    "#A2678A", "#457B9D", "#D4A373", "#8A817C", "#BC6C25"
  ];
}

/**
 * Checks whether email already exists.
 */
function contactEmailExists(email, excludeIndex = -1) {
  const value = email.trim().toLowerCase();
  return loadedContacts.some((contact, index) => {
    return index !== excludeIndex &&
      contact.email?.trim().toLowerCase() === value;
  });
}

/**
 * Shows duplicate email error.
 */
function showDuplicateEmailError(errorId) {
  const error = document.getElementById(errorId);
  if (!error) return;
  error.textContent = "This email already exists.";
}

/**
 * Sets validation error message.
 */
function setValidationError(id, valid, message) {
  const error = document.getElementById(id);
  if (!error) return;
  error.textContent = valid ? "" : message;
}

/**
 * Checks phone number.
 */
function isPhoneValid(phone) {
  if (phone === "") return true;
  const allowed = /^\+?[\d\s()-]+$/;
  const digits = (phone.match(/\d/g) || []).length;
  return allowed.test(phone) && digits >= 8 && digits <= 15;
}

/**
 * Capitalizes a contact name.
 */
function capitalizeContactName(name) {
  return name
    .trim()
    .split(/\s+/)
    .map(capitalizeWord)
    .join(" ");
}

/**
 * Capitalizes one word.
 */
function capitalizeWord(word) {
  return word.charAt(0).toUpperCase() +
    word.slice(1).toLowerCase();
}

/**
 * Returns first letter of name.
 */
function getInitial(name) {
  return name ? name[0].toUpperCase() : "";
}

/** Deletes a contact from Firebase and local storage. */
async function deleteContact(index) {
  const contact = loadedContacts[index];
  if (!contact?.id) return;
  try {
    await removeBoardContact(contact.id);
    loadedContacts.splice(index, 1);
    saveContactsToLocalStorage();
    renderContacts();
    closeEditContactOverlay(index);
    closeContactDetailsOverlay();
  } catch (error) {
    alert("Contact deletion failed: " + error.message);
  }
}