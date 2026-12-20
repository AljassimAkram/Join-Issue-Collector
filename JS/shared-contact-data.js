/**
 * Loads board contacts and updates local storage.
 * @returns {Promise<void>}
 */
async function loadAllContacts() {
  try {
    const firebase = await getTaskFirebase();
    loadedContacts = await fetchBoardContacts(firebase);
    saveContactsToLocalStorage();
  } catch (error) {
    loadedContacts = [];
    localStorage.removeItem("contacts");
    console.error("Contact loading failed:", error);
  }
  renderLoadedContacts();
}

/**
 * Renders contacts without resetting successfully loaded data.
 * @returns {void}
 */
function renderLoadedContacts() {
  if (typeof renderContacts !== "function") return;
  try {
    renderContacts();
  } catch (error) {
    console.error("Contact rendering failed:", error);
  }
}

/**
 * Fetches and formats board contacts from Firebase.
 * @param {Object|null} firebase - Firebase services.
 * @returns {Promise<Array<Object>>} Formatted contacts.
 */
async function fetchBoardContacts(firebase) {
  if (!firebase) return [];
  const snapshot = await firebase.get(
    firebase.ref(firebase.db, "boardContacts")
  );
  return Object.entries(snapshot.val() || {})
    .filter(([, contact]) => isValidStoredContact(contact))
    .map(([id, contact]) => ({ ...formatContact(contact), id }));
}

/**
 * Checks whether a stored contact has a usable name.
 * @param {Object|null} contact - Stored contact.
 * @returns {boolean} Whether the contact can be formatted.
 */
function isValidStoredContact(contact) {
  return typeof contact?.name === "string" &&
    contact.name.trim().length > 0;
}

/**
 * Saves contacts to local storage.
 * @returns {void}
 */
function saveContactsToLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(loadedContacts));
}

/**
 * Builds a reference to an individual board contact.
 * @param {Object} firebase - Firebase services.
 * @param {string} id - Contact ID.
 * @returns {Object} Firebase database reference.
 */
function getBoardContactRef(firebase, id) {
  if (typeof id !== "string" || !id.trim() ||
      /[.#$\[\]\/\x00-\x1f\x7f]/.test(id)) {
    throw new Error("Invalid contact ID.");
  }
  return firebase.ref(firebase.db, `boardContacts/${id}`);
}

/**
 * Extracts the fields permitted in a board contact.
 * @param {Object} contact - Contact data.
 * @returns {Object} Contact fields.
 */
function getBoardContactData(contact) {
  return {
    name: contact.name.trim(),
    email: String(contact.email ?? "").trim().toLowerCase(),
    phone: String(contact.phone ?? ""),
    color: contact.color || "#29ABE2",
  };
}

/**
 * Saves a contact to Firebase for authenticated users.
 * @param {Object} contact - Contact to save.
 * @returns {Promise<void>}
 */
async function saveBoardContact(contact) {
  const firebase = await getTaskFirebase();
  if (!firebase) return;
  if (!isValidStoredContact(contact)) {
    throw new Error("Invalid contact name.");
  }
  const reference = getBoardContactRef(firebase, contact.id);
  await firebase.set(reference, getBoardContactData(contact));
}

/**
 * Deletes an individual contact from Firebase.
 * @param {string} id - Contact ID.
 * @returns {Promise<void>}
 */
async function removeBoardContact(id) {
  const firebase = await getTaskFirebase();
  if (!firebase) return;
  await firebase.set(getBoardContactRef(firebase, id), null);
}

/**
 * Formats a contact without account credentials.
 * @param {Object} contact - Stored contact.
 * @returns {Object} Formatted contact.
 */
function formatContact(contact) {
  const data = getBoardContactData(contact);
  const [firstName, lastName] = data.name.split(/\s+/);
  return {
    ...data,
    letter: firstName.charAt(0).toUpperCase(),
    initialien: (firstName.charAt(0) +
      (lastName || "").charAt(0)).toUpperCase(),
  };
}