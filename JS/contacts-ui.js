/** Opens contact details. @param {number} index - Contact index. */
function openContactDetailsOverlay(index) {
  if (!loadedContacts[index]) return;
  removeActiveContact();
  openContactDetailsByScreen(index);
  setActiveContact(index);
  hideContactsOnMobile();
}

/** Removes the active contact style. */
function removeActiveContact() {
  const contacts = document.querySelectorAll('[id^="contact-id-"]');
  for (const contact of contacts) {
    contact.classList.remove("darkgray-bg");
  }
}

/** Opens contact details for the current screen size. @param {number} index - Contact index. */
function openContactDetailsByScreen(index) {
  if (window.innerWidth < 1180) {
    openMobileContactDetails(index);
    return;
  }
  openDesktopContactDetails(index);
}

/** Marks a contact as active. @param {number} index - Contact index. */
function setActiveContact(index) {
  const contact = document.getElementById(`contact-id-${index}`);
  if (contact) contact.classList.add("darkgray-bg");
}

/** Opens mobile contact details. @param {number} index - Contact index. */
function openMobileContactDetails(index) {
  hideContactList();
  setMobileContactDetail(index);
  setMobileEditOverlay(index);
}

/** Hides the contact list. */
function hideContactList() {
  document.getElementById("contacts")?.classList.add("d-none");
}

/** Displays mobile contact details. @param {number} index - Contact index. */
function setMobileContactDetail(index) {
  const detail = document.getElementById("contact-details-wrapper-id");
  if (!detail) return;
  detail.classList.remove("contact-detail-hidden");
  detail.innerHTML = HTMLopenContactDetailsOverlayMobile(index);
}

/** Renders the mobile edit overlay. @param {number} index - Contact index. */
function setMobileEditOverlay(index) {
  const edit = document.getElementById("edit-contact-details-overlay-id");
  if (edit) edit.innerHTML = HTMLEditOverlay(index);
}

/** Opens desktop contact details. @param {number} index - Contact index. */
function openDesktopContactDetails(index) {
  setDesktopContactDetail(index);
  setDesktopEditOverlay(index);
}

/** Displays desktop contact details. @param {number} index - Contact index. */
function setDesktopContactDetail(index) {
  const detail = document.getElementById("contact-details-wrapper-id");
  if (detail) detail.innerHTML = HTMLopenContactDetailsOverlay(index);
}

/** Renders the desktop edit overlay. @param {number} index - Contact index. */
function setDesktopEditOverlay(index) {
  const edit = document.getElementById("edit-contact-details-overlay-id");
  if (edit) edit.innerHTML = HTMLEditOverlayDesktop(index);
}

/** Hides the contact wrapper on small screens. */
function hideContactsOnMobile() {
  if (window.innerWidth > 830) return;
  document.querySelector(".contacts-wrapper")?.classList.add("d-none");
}

/** Closes contact details and restores the list. */
function closeContactDetailsOverlay() {
  showContactList();
  hideContactDetails();
  renderContactDetailPage();
  removeActiveContact();
  showContactsOnMobile();
}

/** Shows the contact list. */
function showContactList() {
  document.getElementById("contacts")?.classList.remove("d-none");
}

/** Hides the contact details. */
function hideContactDetails() {
  const detail = document.getElementById("contact-details-wrapper-id");
  detail?.classList.add("contact-detail-hidden");
}

/** Restores the contact wrapper. */
function showContactsOnMobile() {
  if (window.innerWidth > 830) return;
  document.querySelector(".contacts-wrapper")?.classList.remove("d-none");
}

/** Starts the contact creation success animation. */
function startAnimation() {
  const flyingDiv = document.getElementById("flying-div-id");
  if (!flyingDiv) return;
  showFlyingDiv(flyingDiv);
  hideFlyingDivLater(flyingDiv);
}

/** Prepares the success animation. @param {HTMLElement} flyingDiv - Animation element. */
function showFlyingDiv(flyingDiv) {
  flyingDiv.classList.remove("d-none", "disappear");
  setTimeout(markFlyingDivVisible, 10, flyingDiv);
}

/** Makes the success animation visible. @param {HTMLElement} flyingDiv - Animation element. */
function markFlyingDivVisible(flyingDiv) {
  flyingDiv.classList.add("visible");
}

/** Schedules the animation to disappear. @param {HTMLElement} flyingDiv - Animation element. */
function hideFlyingDivLater(flyingDiv) {
  setTimeout(beginFlyingDivHide, 3000, flyingDiv);
}

/** Starts the disappearance animation. @param {HTMLElement} flyingDiv - Animation element. */
function beginFlyingDivHide(flyingDiv) {
  flyingDiv.classList.remove("visible");
  flyingDiv.classList.add("disappear");
  removeFlyingDiv(flyingDiv);
}

/** Schedules removal of the animation. @param {HTMLElement} flyingDiv - Animation element. */
function removeFlyingDiv(flyingDiv) {
  setTimeout(finishFlyingDivAnimation, 500, flyingDiv);
}

/** Hides the animation element. @param {HTMLElement} flyingDiv - Animation element. */
function finishFlyingDivAnimation(flyingDiv) {
  flyingDiv.classList.add("d-none");
}

/** Shows the edit and delete menu. */
function showEditDeleteDiv() {
  toggleEditDeleteDiv(false);
}

/** Hides the edit and delete menu. */
function hideEditDeleteDiv() {
  toggleEditDeleteDiv(true);
}

/** Updates edit and delete menu visibility. @param {boolean} hidden - Hidden state. */
function toggleEditDeleteDiv(hidden) {
  const element = document.getElementById("edit-delete-div-id");
  if (element) element.classList.toggle("d-none", hidden);
}

/** Opens a contact specified in the URL. */
function openContactFromUrl() {
  const value = getContactUrlValue();
  if (!value) return;
  const index = findContactIndex(value);
  if (index === -1) return;
  openContactDetailsOverlay(index);
  clearContactUrl();
}

/** Gets the contact parameter from the URL. @returns {string} Contact name or email. */
function getContactUrlValue() {
  const params = new URLSearchParams(window.location.search);
  return params.get("contact")?.trim().toLowerCase() || "";
}

/** Finds a contact by email or name. @param {string} value - Search value. @returns {number} Contact index or -1. */
function findContactIndex(value) {
  for (let index = 0; index < loadedContacts.length; index++) {
    const contact = loadedContacts[index];
    const email = contact.email?.trim().toLowerCase();
    const name = contact.name?.trim().toLowerCase();
    if (email === value || name === value) return index;
  }
  return -1;
}

/** Removes the contact parameter from the URL. */
function clearContactUrl() {
  window.history.replaceState({}, "", window.location.pathname);
}