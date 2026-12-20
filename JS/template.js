/** Escapes dynamic HTML text and attributes. @param {unknown} value - Input value. @returns {string} Escaped text. */
function escapeTemplateText(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Validates an avatar color. @param {string} color - Color value. @returns {string} Safe color. */
function getTemplateColor(color) {
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)
    ? color : "#3498db";
}

/** Validates a list index. @param {number} index - List index. @returns {boolean} Valid index. */
function isTemplateIndexValid(index) {
  return Number.isSafeInteger(index) && index >= 0;
}

/** Gets a contact with escaped display values. @param {number} index - Contact index. @returns {Object|null} Safe contact. */
function getTemplateContact(index) {
  if (!isTemplateIndexValid(index)) return null;
  const contact = loadedContacts[index];
  if (!contact) return null;
  return {
    name: escapeTemplateText(contact.name),
    email: escapeTemplateText(contact.email),
    phone: escapeTemplateText(contact.phone),
    initials: escapeTemplateText(contact.initialien),
    color: getTemplateColor(contact.color),
    mailto: getTemplateMailto(contact.email),
  };
}

/** Creates a safe email link. @param {string} email - Email address. @returns {string} Email link. */
function getTemplateMailto(email) {
  if (typeof email !== "string" || !email.trim()) return "#";
  try {
    return "mailto:" + encodeURIComponent(email).replace(/%40/g, "@");
  } catch {
    return "#";
  }
}

/** Renders a selectable contact. @param {string} color - Avatar color. @param {string} initials - Initials. @param {Object} user - Contact. @param {number} index - Contact index. @param {string|boolean} isChecked - Selection state. @returns {string} HTML. */
function renderAddToTaskContacts(color, initials, user, index, isChecked) {
  if (!isTemplateIndexValid(index)) return "";
  const checked = isChecked === "checked" || isChecked === true;
  return `<div class="contact ${checked ? "selected-user" : ""}" onclick="checkBoxUserTask(${index}, event)">
    <div class="name-and-img">
      ${renderAddedUsers(color, initials)}
      <p>${escapeTemplateText(user?.name)}</p>
    </div>
    <input onclick="checkBoxUserTask(${index}, event)" type="checkbox" ${checked ? "checked" : ""} name="checkbox">
  </div>`;
}

/** Renders an initials circle. @param {string} color - Avatar color. @param {string} initials - Initials. @returns {string} HTML. */
function renderAddedUsers(color, initials) {
  return `<div class="initials-circle" style="background-color: ${getTemplateColor(color)};">
    ${escapeTemplateText(initials)}
  </div>`;
}

/** Renders the remaining contact count. @param {string} countText - Count label. @returns {string} HTML. */
function renderAddedUsersPlaceholder(countText) {
  return `<div class="initials-circle" style="background-color: gray;">
    ${escapeTemplateText(countText)}
  </div>`;
}

/** Renders a guest greeting. @param {string} greeting - Greeting. @param {string} userName - User name. @returns {string} HTML. */
function regardsGastTemplate(greeting, userName) {
  return `<h2>${escapeTemplateText(greeting)}</h2>
    <h1>${escapeTemplateText(userName)}</h1>`;
}

/** Renders a registered user greeting. @param {string} greeting - Greeting. @param {string} userName - User name. @returns {string} HTML. */
function regardsUserTemplate(greeting, userName) {
  return `<h2>${escapeTemplateText(greeting)},</h2>
    <h1>${escapeTemplateText(userName)}</h1>`;
}

/** Renders the user's logo. @param {string} initials - Initials. @param {string} color - Avatar color. @param {Object} user - User. @returns {string} HTML. */
function renderUserLogo(initials, color, user) {
  return `<div><div class="name-and-img">
    <div class="initials-circle-logo"><h3>${escapeTemplateText(initials)}</h3></div>
  </div></div>`;
}

/** Renders a contact letter group. @param {string} currentLetter - Group letter. @returns {string} HTML. */
function renderCurrentLetter(currentLetter) {
  const letter = escapeTemplateText(currentLetter);
  return `<div class="contacts-section-header">
    <h3>${letter}</h3><div class="seperation-line"></div>
  </div><div class="contacts-container" id="contact-container-${letter}"></div>`;
}

/** Renders a contact list entry. @param {number} index - Contact index. @param {string} initialien - Initials. @returns {string} HTML. */
function renderCurrentContacts(index, initialien) {
  const contact = getTemplateContact(index);
  if (!contact) return "";
  return `<div class="contact" id="contact-id-${index}" onclick="openContactDetailsOverlay(${index})">
    <div class="contact-avatar" style="background-color: ${contact.color};">${escapeTemplateText(initialien)}</div>
    <div class="contact-avatar-infos"><span>${contact.name}</span>
      <a href="${contact.mailto}" onclick="event.preventDefault(); event.stopPropagation(); openContactDetailsOverlay(${index})">
        ${contact.email}
      </a>
    </div>
  </div>`;
}

/** Renders the contact details title. @param {boolean} mobile - Mobile layout. @param {boolean} back - Show back button. @returns {string} HTML. */
function renderTemplateContactHeader(mobile, back = true) {
  const title = mobile
    ? '<div class="page-title"><h1>Contacts</h1><p>Better with a team</p><div class="blue-line"></div></div>'
    : '<div class="page-title-desktop"><h1>Contacts</h1><div class="blue-line-desktop"></div><p>Better with a team</p></div>';
  const arrow = '<img class="arrow-left-contact-details" src="../Assets/left-arrow-blue.svg" alt="arrow_left" onclick="closeContactDetailsOverlay()">';
  return `<div class="contact-detail-title-wrapper">${title}${back ? arrow : ""}</div>`;
}

/** Renders the empty contact detail page. */
function renderContactDetailPage() {
  const content = document.getElementById("contact-details-wrapper-id");
  if (content) content.innerHTML = renderTemplateContactHeader(false, false);
}

/** Renders contact information. @param {Object} contact - Escaped contact. @returns {string} HTML. */
function renderTemplateContactInfo(contact) {
  return `<p>Contact Information</p>
    <h5>Email</h5><a href="#">${contact.email}</a>
    <h5>Phone</h5><a href="#">${contact.phone}</a>`;
}

/** Renders mobile contact action buttons. @param {number} index - Valid contact index. @returns {string} HTML. */
function renderTemplateMobileActions(index) {
  if (!isTemplateIndexValid(index)) return "";
  return `<div class="three-points-menu-div">
    <img class="three-points-menu" src="../Assets/threePointsMenu.png" onclick="showEditDeleteDiv()" alt="threePointsMenu">
    <div class="edit-delete-div d-none" id="edit-delete-div-id">
      <div class="edit-delete-flex-div" onclick="openEditContactOverlay()"><img src="../Assets/edit.svg" alt=""><span>Edit</span></div>
      <div class="edit-delete-flex-div" onclick="deleteContact(${index})"><img src="../Assets/delete.svg" alt=""><span>Delete</span></div>
    </div>
  </div>`;
}

/** Renders mobile contact details. @param {number} index - Contact index. @returns {string} HTML. */
function HTMLopenContactDetailsOverlayMobile(index) {
  const contact = getTemplateContact(index);
  if (!contact) return "";
  return `${renderTemplateContactHeader(true)}<div class="contact-detail-view">
    <div class="contact-avatar-and-name">
      <div class="detail-contact-avatar" style="background-color: ${contact.color};">${contact.initials}</div>
      <h2>${contact.name}</h2>
    </div>${renderTemplateContactInfo(contact)}
  </div>${renderTemplateMobileActions(index)}`;
}

/** Renders desktop contact action buttons. @param {number} index - Valid contact index. @returns {string} HTML. */
function renderTemplateDesktopActions(index) {
  if (!isTemplateIndexValid(index)) return "";
  return `<div class="edit-delete-button-div-desktop">
    <div class="edit-button-desktop" onclick="openEditContactOverlay()"><img class="edit-img-blue" src="../Assets/edit.svg" alt="Edit_SVG"><p>Edit</p></div>
    <div class="delete-button-desktop" onclick="deleteContact(${index})"><img class="delete-img-blue" src="../Assets/delete.svg" alt="delete_SVG"><p>Delete</p></div>
  </div>`;
}

/** Renders desktop contact details. @param {number} index - Contact index. @returns {string} HTML. */
function HTMLopenContactDetailsOverlay(index) {
  const contact = getTemplateContact(index);
  if (!contact) return "";
  return `${renderTemplateContactHeader(false)}<div class="contact-detail-view">
    <div class="contact-avatar-and-name">
      <div class="detail-contact-avatar" style="background-color: ${contact.color};">${contact.initials}</div>
      <div class="detail-name-div"><h2>${contact.name}</h2>${renderTemplateDesktopActions(index)}</div>
    </div>${renderTemplateContactInfo(contact)}
  </div>`;
}

/** Renders contact form fields. @param {Object} contact - Escaped contact values. @param {boolean} desktop - Desktop layout. @param {boolean} edit - Edit mode. @returns {string} HTML. */
function renderTemplateContactFields(contact, desktop, edit) {
  const layout = desktop ? "input-layout-desktop" : "input-layout";
  const prefix = edit ? "edit" : "add";
  const suffix = edit ? "-id" : "";
  return `<input class="${layout} input-person" value="${contact.name}" placeholder="Name" type="text" id="${prefix}-input-name-id">
    <div id="name-error${suffix}" class="input-layout error-message"></div>
    <input class="${layout} input-mail" value="${contact.email}" placeholder="Email" type="email" id="${prefix}-input-mail-id">
    <div id="mail-error${suffix}" class="input-layout error-message"></div>
    <input class="${layout} input-phone" value="${contact.phone}" placeholder="Phone" type="tel" id="${prefix}-input-phone-id">
    <div id="phone-error${suffix}" class="input-layout error-message"></div>`;
}

/** Renders the mobile add-contact overlay. @returns {string} HTML. */
function HTMLOpenAddContactOverlay() {
  const contact = { name: "", email: "", phone: "" };
  return `<div class="overlay-edit-contact">
    <div class="middle-avatar-overlay gray-bg"><img src="../Assets/person.svg" alt=""></div>
    <div class="upper-half"><div class="cross-close" onclick="closeAddContactOverlay()">X</div>
      <div class="edit-contact-title"><h1>Add contact</h1><h6>Tasks are better with a team!</h6><div class="blue-line"></div></div>
    </div>
    <div class="lower-half"><div class="input-fields-add">
      ${renderTemplateContactFields(contact, false, false)}
      <button onclick="addNewContact()" class="create-button">Create contact ✓<i class="fa-sharp-duotone fa-solid fa-check"></i></button>
    </div></div>
  </div>`;
}

/** Renders the desktop add-contact overlay. @returns {string} HTML. */
function HTMLOpenAddContactOverlayDesktop() {
  const contact = { name: "", email: "", phone: "" };
  return `<div class="overlay-edit-contact-desktop">
    <div class="middle-avatar-desktop gray-bg"><img src="../Assets/person.svg" alt=""></div>
    <div class="left-part"><div class="edit-contact-title-desktop"><img src="../Assets/Capa 2.svg" alt="Join"><h1>Add contact</h1><h2>Tasks are better with a team!</h2><div class="blue-line"></div></div></div>
    <div class="right-part"><img onclick="closeAddContactOverlay()" class="close-cross-desktop" src="../Assets/close.svg" alt="">
      <div class="input-fields-desktop">${renderTemplateContactFields(contact, true, false)}
        <div class="delete-save-buttons-desktop">
          <button onclick="closeAddContactOverlay()" class="overlay-cancel-button-desktop">Cancel x</button>
          <button onclick="addNewContact()" class="overlay-create-button-desktop">Create Contact <img src="../Assets/check.svg" alt=""><i class="fa-sharp-duotone fa-solid fa-check save-padding"></i></button>
        </div></div></div>
  </div>`;
}

/** Renders a subtask input. @param {string} subtask - Subtask text. @param {number} index - Subtask index. @returns {string} HTML. */
function getSubtasksTemplate(subtask, index) {
  if (!isTemplateIndexValid(index)) return "";
  return `<div class="subtask-label" id="subtask-label-${index}"><ul id="subtask-list-${index}"><li>
    <div class="subtask"><div>
      <input id="edit-subtask-${index}" class="edit-subtask" type="text" value="${escapeTemplateText(subtask)}" onfocus="editSubtask(${index})">
    </div><div class="images-container" id="images-container-${index}">
      <img class="edit-subtask-img" id="edit-subtask-img-${index}" onclick="editSubtask(${index})" src="../Assets/edit.png" alt="Edit Icon">
      <img class="confirm-subtask" id="confirm-subtask-${index}" onclick="confirmSubtask(${index})" src="../Assets/check_blue.png" style="display: none;">
      <button class="delete-btn" onclick="deleteSubtask(${index})"><img id="delete-subtask-${index}" src="../Assets/delete.png" alt="delete Icon"></button>
    </div></div>
  </li></ul></div>`;
}

/** Renders the mobile edit-contact overlay. @param {number} index - Contact index. @returns {string} HTML. */
function HTMLEditOverlay(index) {
  const contact = getTemplateContact(index);
  if (!contact) return "";
  return `<div class="overlay-edit-contact">
    <div class="middle-avatar" style="background-color: ${contact.color};">${contact.initials}</div>
    <div class="upper-half"><div class="cross-close" onclick="closeEditContactOverlay(${index})">X</div>
      <div class="edit-contact-title"><h1>Edit contact</h1><div class="blue-line"></div></div>
    </div>
    <div class="lower-half-edit"><div class="input-fields-add">${renderTemplateContactFields(contact, false, true)}
      <div class="delete-safe-buttons"><button onclick="deleteContact(${index})" class="delete-button">Delete</button>
        <button onclick="editContact(${index})" class="save-button">Save<i class="fa-sharp-duotone fa-solid fa-check save-padding"></i></button>
    </div></div></div>
  </div>`;
}

/** Renders the desktop edit-contact overlay. @param {number} index - Contact index. @returns {string} HTML. */
function HTMLEditOverlayDesktop(index) {
  const contact = getTemplateContact(index);
  if (!contact) return "";
  return `<div class="overlay-edit-contact-desktop">
    <div class="middle-avatar-desktop" style="background-color: ${contact.color};">${contact.initials}</div>
    <div class="left-part"><div class="edit-contact-title-desktop"><img src="../Assets/Capa 2.svg" alt="Join"><h1>Edit contact</h1><div class="blue-line"></div></div></div>
    <div class="right-part"><img onclick="closeEditContactOverlay(${index})" class="close-cross-desktop" src="../Assets/close.svg" alt="">
      <div class="input-fields-desktop">${renderTemplateContactFields(contact, true, true)}
        <div class="delete-save-buttons-desktop"><button onclick="deleteContact(${index})" class="overlay-delete-button-desktop">Delete</button>
          <button onclick="editContact(${index})" class="overlay-save-button-desktop">Save<i class="fa-sharp-duotone fa-solid fa-check save-padding"></i></button>
    </div></div></div>
  </div>`;
}

/** Validates a summary priority icon. @param {string} icon - Icon path. @returns {string} Safe icon path. */
function getTemplatePriorityIcon(icon) {
  const icons = ["../Assets/prio_arrow_white.png", "../Assets/prio_medium.png", "../Assets/prio_arrowDown_white.png"];
  return icons.includes(icon) ? icon : "../Assets/prio_medium.png";
}

/** Renders the next deadline. @param {string} priorityIcon - Icon path. @param {string} formattedDate - Date text. @param {string} priorityText - Priority label. @returns {string} HTML. */
function getDueDateTemplate(priorityIcon, formattedDate, priorityText) {
  const priority = String(priorityText ?? "").toLowerCase();
  const valid = ["urgent", "medium", "low"].includes(priority);
  const priorityClass = getPriorityClass(valid ? priority : "unknown");
  return `<div class="task-info"><div class="prio">
    <div class="${escapeTemplateText(priorityClass)}"><img class="prio-img" src="${getTemplatePriorityIcon(priorityIcon)}" /></div>
    <div class="status"><h4>1</h4><p>${escapeTemplateText(priorityText)}</p></div>
    </div><hr style="height: 102px; display: inline-block; border: 1px solid #d1d1d1;" />
    <div class="date"><h3>${escapeTemplateText(formattedDate)}</h3><p>Upcoming Deadline</p></div>
  </div>`;
}