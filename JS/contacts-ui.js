/**
 * Opens contact details.
 */
function openContactDetailsOverlay(index) {
  removeActiveContact();
  openContactDetailsByScreen(index);
  setActiveContact(index);
  hideContactsOnMobile();
}

/**
 * Removes active contact style.
 */
function removeActiveContact() {
  const contacts = document.querySelectorAll(
    '[id^="contact-id-"]'
  );
  contacts.forEach((contact) => {
    contact.classList.remove("darkgray-bg");
  });
}

/**
 * Opens details for screen size.
 */
function openContactDetailsByScreen(index) {
  if (window.innerWidth < 1180) {
    openMobileContactDetails(index);
    return;
  }
  openDesktopContactDetails(index);
}

/**
 * Marks contact as active.
 */
function setActiveContact(index) {
  const contact = document.getElementById(
    `contact-id-${index}`
  );
  if (!contact) return;
  contact.classList.add("darkgray-bg");
}

/**
 * Opens mobile contact details.
 */
function openMobileContactDetails(index) {
  hideContactList();
  setMobileContactDetail(index);
  setMobileEditOverlay(index);
}

/**
 * Hides contact list.
 */
function hideContactList() {
  document
    .getElementById("contacts")
    .classList.add("d-none");
}

/**
 * Sets mobile contact detail.
 */
function setMobileContactDetail(index) {
  const detail = document.getElementById(
    "contact-details-wrapper-id"
  );
  detail.classList.remove("contact-detail-hidden");
  detail.innerHTML = HTMLopenContactDetailsOverlayMobile(index);
}

/**
 * Sets mobile edit overlay.
 */
function setMobileEditOverlay(index) {
  const edit = document.getElementById(
    "edit-contact-details-overlay-id"
  );
  edit.innerHTML = HTMLEditOverlay(index);
}

/**
 * Opens desktop contact details.
 */
function openDesktopContactDetails(index) {
  setDesktopContactDetail(index);
  setDesktopEditOverlay(index);
}

/**
 * Sets desktop contact detail.
 */
function setDesktopContactDetail(index) {
  const detail = document.getElementById(
    "contact-details-wrapper-id"
  );
  detail.innerHTML = HTMLopenContactDetailsOverlay(index);
}

/**
 * Sets desktop edit overlay.
 */
function setDesktopEditOverlay(index) {
  const edit = document.getElementById(
    "edit-contact-details-overlay-id"
  );
  edit.innerHTML = HTMLEditOverlayDesktop(index);
}

/**
 * Hides contacts on mobile.
 */
function hideContactsOnMobile() {
  if (window.innerWidth > 830) return;
  document
    .querySelector(".contacts-wrapper")
    .classList.add("d-none");
}

/**
 * Closes contact details.
 */
function closeContactDetailsOverlay() {
  showContactList();
  hideContactDetails();
  renderContactDetailPage();
  removeActiveContact();
  showContactsOnMobile();
}

/**
 * Shows contact list.
 */
function showContactList() {
  document
    .getElementById("contacts")
    .classList.remove("d-none");
}

/**
 * Hides contact details.
 */
function hideContactDetails() {
  document
    .getElementById("contact-details-wrapper-id")
    .classList.add("contact-detail-hidden");
}

/**
 * Shows contacts on mobile.
 */
function showContactsOnMobile() {
  if (window.innerWidth > 830) return;
  document
    .querySelector(".contacts-wrapper")
    .classList.remove("d-none");
}

/**
 * Starts success animation.
 */
function startAnimation() {
  const flyingDiv = document.getElementById("flying-div-id");
  if (!flyingDiv) return;
  showFlyingDiv(flyingDiv);
  hideFlyingDivLater(flyingDiv);
}

/**
 * Shows animation.
 */
function showFlyingDiv(flyingDiv) {
  flyingDiv.classList.remove("d-none", "disappear");
  setTimeout(() => {
    flyingDiv.classList.add("visible");
  }, 10);
}

/**
 * Hides animation later.
 */
function hideFlyingDivLater(flyingDiv) {
  setTimeout(() => {
    flyingDiv.classList.remove("visible");
    flyingDiv.classList.add("disappear");
    removeFlyingDiv(flyingDiv);
  }, 3000);
}

/**
 * Removes animation.
 */
function removeFlyingDiv(flyingDiv) {
  setTimeout(() => {
    flyingDiv.classList.add("d-none");
  }, 500);
}

/**
 * Shows edit/delete menu.
 */
function showEditDeleteDiv() {
  toggleEditDeleteDiv(false);
}

/**
 * Hides edit/delete menu.
 */
function hideEditDeleteDiv() {
  toggleEditDeleteDiv(true);
}

/**
 * Toggles edit/delete menu.
 */
function toggleEditDeleteDiv(hidden) {
  const element = document.getElementById(
    "edit-delete-div-id"
  );
  if (!element) return;
  element.classList.toggle("d-none", hidden);
}

/**
 * Opens contact from URL.
 */
function openContactFromUrl() {
  const value = getContactUrlValue();
  if (!value) return;
  const index = findContactIndex(value);
  if (index === -1) return;
  openContactDetailsOverlay(index);
  clearContactUrl();
}

/**
 * Gets contact from URL.
 */
function getContactUrlValue() {
  const params = new URLSearchParams(window.location.search);
  return params.get("contact")?.toLowerCase() || "";
}

/**
 * Finds contact by name or email.
 */
function findContactIndex(value) {
  return loadedContacts.findIndex((contact) => {
    return contact.email?.toLowerCase() === value ||
      contact.name?.toLowerCase() === value;
  });
}

/**
 * Clears contact URL parameter.
 */
function clearContactUrl() {
  window.history.replaceState(
    {}, "", window.location.pathname
  );
}