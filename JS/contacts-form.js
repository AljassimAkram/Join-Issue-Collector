let isContactFormSaving = false;

/** Opens the add-contact overlay. */
function OpenAddContactOverlay() {
  if (isContactFormSaving) return;
  const overlay = document.getElementById("add-contact-div-overlay-id");
  if (!overlay) return;
  setAddContactOverlayContent(overlay);
  overlay.classList.remove("d-none");
}

/** Renders the responsive add-contact form. @param {HTMLElement} overlay - Overlay element. */
function setAddContactOverlayContent(overlay) {
  overlay.innerHTML = window.innerWidth < 1180
    ? HTMLOpenAddContactOverlay()
    : HTMLOpenAddContactOverlayDesktop();
}

/** Closes the add-contact overlay. */
function closeAddContactOverlay() {
  const overlay = document.getElementById("add-contact-div-overlay-id");
  overlay?.classList.add("d-none");
}

/** Gets a trimmed input value. @param {string} id - Input ID. @returns {string} Input value. */
function getContactInput(id) {
  return document.getElementById(id)?.value.trim() || "";
}

/** Collects contact form values. @param {string} prefix - Add or edit prefix. @returns {Object} Contact data. */
function getContactFormData(prefix) {
  return {
    name: getContactInput(`${prefix}-input-name-id`),
    mail: getContactInput(`${prefix}-input-mail-id`),
    phone: getContactInput(`${prefix}-input-phone-id`),
  };
}

/** Gets new contact data. @returns {Object} Contact data. */
function getNewContactData() {
  return getContactFormData("add");
}

/** Validates and submits a new contact. @returns {Promise<void>|undefined} Save operation. */
function addNewContact() {
  if (isContactFormSaving) return;
  const data = getNewContactData();
  if (!validateNewContact(data)) return;
  if (contactEmailExists(data.mail)) {
    showDuplicateEmailError("mail-error");
    return;
  }
  return saveNewContact(data);
}

/** Sets form saving state and disables overlay buttons. @param {boolean} saving - Saving state. */
function setContactFormSaving(saving) {
  isContactFormSaving = saving;
  const selector = "#add-contact-div-overlay-id button, #edit-contact-details-overlay-id button";
  for (const button of document.querySelectorAll(selector)) {
    button.disabled = saving;
  }
}

/** Updates the contacts cache and list. */
function refreshSavedContacts() {
  saveContactsToLocalStorage();
  renderContacts();
}

/** Adds a saved contact to the local list. @param {Object} contact - Saved contact. */
function finishNewContact(contact) {
  loadedContacts.push(contact);
  refreshSavedContacts();
  closeAddContactOverlay();
  startAnimation();
}

/** Saves a new contact to Firebase and local storage. @param {Object} data - Contact data. */
async function saveNewContact(data) {
  if (isContactFormSaving) return;
  setContactFormSaving(true);
  try {
    const contact = createNewContact(data.name, data.mail, data.phone);
    contact.id = crypto.randomUUID();
    await saveBoardContact(contact);
    finishNewContact(contact);
  } catch (error) {
    alert("Contact save failed: " + error.message);
  } finally {
    setContactFormSaving(false);
  }
}

/** Validates the add-contact form. @param {Object} data - Contact data. @returns {boolean} Valid form. */
function validateNewContact(data) {
  const nameValid = validateName(data.name);
  const mailValid = validateEmail(data.mail);
  const phoneValid = validatePhone(data.phone);
  return nameValid && mailValid && phoneValid;
}

/** Validates a contact name. @param {string} name - Name. @param {string} errorId - Error element ID. @returns {boolean} Valid name. */
function validateContactNameField(name, errorId) {
  const regex = /^\p{L}[\p{L}\p{M}]*(?:[\s'’\-]+\p{L}[\p{L}\p{M}]*)*$/u;
  const valid = typeof name === "string" && regex.test(name.trim());
  setValidationError(errorId, valid, "Please enter a valid name.");
  return valid;
}

/** Validates a contact email. @param {string} mail - Email. @param {string} errorId - Error element ID. @returns {boolean} Valid email. */
function validateContactEmailField(mail, errorId) {
  const regex = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
  const valid = typeof mail === "string" && regex.test(mail.trim());
  setValidationError(errorId, valid, "Please enter a valid email address.");
  return valid;
}

/** Validates a contact phone number. @param {string} phone - Phone number. @param {string} errorId - Error element ID. @returns {boolean} Valid phone. */
function validateContactPhoneField(phone, errorId) {
  const valid = isPhoneValid(phone);
  setValidationError(errorId, valid, "Please enter a valid phone number.");
  return valid;
}

/** Validates a new contact name. @param {string} name - Name. @returns {boolean} Valid name. */
function validateName(name) {
  return validateContactNameField(name, "name-error");
}

/** Validates a new contact email. @param {string} mail - Email. @returns {boolean} Valid email. */
function validateEmail(mail) {
  return validateContactEmailField(mail, "mail-error");
}

/** Validates a new contact phone number. @param {string} phone - Phone number. @returns {boolean} Valid phone. */
function validatePhone(phone) {
  return validateContactPhoneField(phone, "phone-error");
}

/** Creates a contact object. @param {string} name - Name. @param {string} mail - Email. @param {string} phone - Phone number. @param {string} color - Avatar color. @returns {Object} Contact. */
function createNewContact(name, mail, phone, color = getRandomColor()) {
  const formattedName = capitalizeContactName(name);
  const names = formattedName.split(" ");
  return buildContactObject(formattedName, names, mail, phone, color);
}

/** Builds contact data. @param {string} name - Formatted name. @param {string[]} names - Name parts. @param {string} mail - Email. @param {string} phone - Phone number. @param {string} color - Avatar color. @returns {Object} Contact. */
function buildContactObject(name, names, mail, phone, color) {
  const firstName = names[0] || "";
  const lastName = names[1] || "";
  return {
    name,
    email: normalizeContactEmail(mail),
    phone,
    letter: getInitial(firstName),
    initialien: getInitial(firstName) + getInitial(lastName),
    color,
  };
}

/** Opens the edit-contact overlay. */
function openEditContactOverlay() {
  if (isContactFormSaving) return;
  const overlay = document.getElementById("edit-contact-details-overlay-id");
  overlay?.classList.remove("d-none");
}

/** Closes the edit-contact overlay. @param {number} index - Contact index. */
function closeEditContactOverlay(index) {
  const overlay = document.getElementById("edit-contact-details-overlay-id");
  overlay?.classList.add("d-none");
  if (loadedContacts[index]) openContactDetailsOverlay(index);
}

/** Gets edited contact data. @returns {Object} Contact data. */
function getEditedContactData() {
  return getContactFormData("edit");
}

/** Validates and submits contact changes. @param {number} index - Contact index. @returns {Promise<void>|undefined} Save operation. */
function editContact(index) {
  if (isContactFormSaving || !loadedContacts[index]) return;
  const data = getEditedContactData();
  if (!validateEditedContact(data)) return;
  if (contactEmailExists(data.mail, index)) {
    showDuplicateEmailError("mail-error-id");
    return;
  }
  return saveEditedContact(index, data);
}

/** Finds a contact by its ID. @param {string} id - Contact ID. @returns {number} Contact index or -1. */
function findSavedContactIndex(id) {
  return loadedContacts.findIndex((contact) => contact?.id === id);
}

/** Updates a saved contact in the local list. @param {Object} contact - Saved contact. */
function finishEditedContact(contact) {
  const index = findSavedContactIndex(contact.id);
  if (index !== -1) loadedContacts[index] = contact;
  refreshSavedContacts();
  closeEditContactOverlay(findSavedContactIndex(contact.id));
}

/** Creates edited contact data while retaining the ID. @param {Object} original - Original contact. @param {Object} data - Edited data. @returns {Object} Updated contact. */
function createEditedContact(original, data) {
  const contact = createNewContact(
    data.name, data.mail, data.phone, original.color
  );
  return { ...original, ...contact, id: original.id };
}

/** Saves contact changes while retaining the original ID. @param {number} index - Contact index. @param {Object} data - Edited data. */
async function saveEditedContact(index, data) {
  const original = loadedContacts[index];
  if (isContactFormSaving || !original?.id || deletingContactIds.has(original.id)) return;
  setContactFormSaving(true);
  try {
    const contact = createEditedContact(original, data);
    await saveBoardContact(contact);
    finishEditedContact(contact);
  } catch (error) {
    alert("Contact update failed: " + error.message);
  } finally {
    setContactFormSaving(false);
  }
}

/** Validates the edit-contact form. @param {Object} data - Contact data. @returns {boolean} Valid form. */
function validateEditedContact(data) {
  const nameValid = validateEditName(data.name);
  const mailValid = validateEditEmail(data.mail);
  const phoneValid = validateEditPhone(data.phone);
  return nameValid && mailValid && phoneValid;
}

/** Validates an edited contact name. @param {string} name - Name. @returns {boolean} Valid name. */
function validateEditName(name) {
  return validateContactNameField(name, "name-error-id");
}

/** Validates an edited contact email. @param {string} mail - Email. @returns {boolean} Valid email. */
function validateEditEmail(mail) {
  return validateContactEmailField(mail, "mail-error-id");
}

/** Validates an edited contact phone number. @param {string} phone - Phone number. @returns {boolean} Valid phone. */
function validateEditPhone(phone) {
  return validateContactPhoneField(phone, "phone-error-id");
}