/**
 * Opens add contact overlay.
 */
function OpenAddContactOverlay() {
  const overlay = document.getElementById(
    "add-contact-div-overlay-id"
  );
  overlay.classList.remove("d-none");
  setAddContactOverlayContent(overlay);
}

/**
 * Sets add contact overlay content.
 */
function setAddContactOverlayContent(overlay) {
  if (window.innerWidth < 1180) {
    overlay.innerHTML = HTMLOpenAddContactOverlay();
    return;
  }
  overlay.innerHTML = HTMLOpenAddContactOverlayDesktop();
}

/**
 * Closes add contact overlay.
 */
function closeAddContactOverlay() {
  document
    .getElementById("add-contact-div-overlay-id")
    .classList.add("d-none");
}

/**
 * Returns trimmed input value.
 */
function getContactInput(id) {
  return document.getElementById(id).value.trim();
}

/**
 * Returns new contact data.
 */
function getNewContactData() {
  return {
    name: getContactInput("add-input-name-id"),
    mail: getContactInput("add-input-mail-id"),
    phone: getContactInput("add-input-phone-id")
  };
}

/**
 * Adds a new contact.
 */
function addNewContact() {
  const data = getNewContactData();
  if (!validateNewContact(data)) return;
  if (contactEmailExists(data.mail)) {
    showDuplicateEmailError("mail-error");
    return;
  }
  saveNewContact(data);
}

/**
 * Saves new contact.
 */
function saveNewContact(data) {
  loadedContacts.push(
    createNewContact(data.name, data.mail, data.phone)
  );
  saveContactsToLocalStorage();
  renderContacts();
  closeAddContactOverlay();
  startAnimation();
}

/**
 * Validates new contact.
 */
function validateNewContact(data) {
  const nameValid = validateName(data.name);
  const mailValid = validateEmail(data.mail);
  const phoneValid = validatePhone(data.phone);
  return nameValid && mailValid && phoneValid;
}

/**
 * Validates name.
 */
function validateName(name) {
  const regex = /^[a-zA-ZäöüßÄÖÜéèêñáàäâëç\s]+$/u;
  const valid = regex.test(name) && name.length > 0;
  setValidationError(
    "name-error", valid, "Please enter a valid name."
  );
  return valid;
}

/**
 * Validates email.
 */
function validateEmail(mail) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const valid = regex.test(mail);
  setValidationError(
    "mail-error", valid, "Please enter a valid email address."
  );
  return valid;
}

/**
 * Validates phone.
 */
function validatePhone(phone) {
  const valid = isPhoneValid(phone);
  setValidationError(
    "phone-error", valid, "Please enter a valid phone number."
  );
  return valid;
}

/**
 * Creates contact object.
 */
function createNewContact(name, mail, phone, color = getRandomColor()) {
  const formattedName = capitalizeContactName(name);
  const names = formattedName.split(" ");
  return buildContactObject(
    formattedName, names, mail, phone, color
  );
}

/**
 * Builds contact object.
 */
function buildContactObject(name, names, mail, phone, color) {
  const firstName = names[0] || "";
  const lastName = names[1] || "";
  return {
    name, email: mail, phone,
    letter: getInitial(firstName),
    initialien: getInitial(firstName) + getInitial(lastName),
    color
  };
}

/**
 * Opens edit contact overlay.
 */
function openEditContactOverlay() {
  document
    .getElementById("edit-contact-details-overlay-id")
    .classList.remove("d-none");
}

/**
 * Closes edit contact overlay.
 */
function closeEditContactOverlay(index) {
  document
    .getElementById("edit-contact-details-overlay-id")
    .classList.add("d-none");
  openContactDetailsOverlay(index);
}

/**
 * Returns edited contact data.
 */
function getEditedContactData() {
  return {
    name: getContactInput("edit-input-name-id"),
    mail: getContactInput("edit-input-mail-id"),
    phone: getContactInput("edit-input-phone-id")
  };
}

/**
 * Edits contact.
 */
function editContact(index) {
  const data = getEditedContactData();
  if (!validateEditedContact(data)) return;
  if (contactEmailExists(data.mail, index)) {
    showDuplicateEmailError("mail-error-id");
    return;
  }
  saveEditedContact(index, data);
}

/**
 * Saves edited contact.
 */
function saveEditedContact(index, data) {
  const color = loadedContacts[index].color;
  loadedContacts[index] = createNewContact(
    data.name, data.mail, data.phone, color
  );
  saveContactsToLocalStorage();
  renderContacts();
  closeEditContactOverlay(index);
}

/**
 * Validates edited contact.
 */
function validateEditedContact(data) {
  const nameValid = validateEditName(data.name);
  const mailValid = validateEditEmail(data.mail);
  const phoneValid = validateEditPhone(data.phone);
  return nameValid && mailValid && phoneValid;
}

/**
 * Validates edited name.
 */
function validateEditName(name) {
  const regex = /^[a-zA-ZäöüßÄÖÜéèêñáàäâëç\s]+$/u;
  const valid = regex.test(name) && name.length > 0;
  setValidationError(
    "name-error-id", valid, "Please enter a valid name."
  );
  return valid;
}

/**
 * Validates edited email.
 */
function validateEditEmail(mail) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const valid = regex.test(mail);
  setValidationError(
    "mail-error-id", valid, "Please enter a valid email address."
  );
  return valid;
}

/**
 * Validates edited phone.
 */
function validateEditPhone(phone) {
  const valid = isPhoneValid(phone);
  setValidationError(
    "phone-error-id", valid, "Please enter a valid phone number."
  );
  return valid;
}