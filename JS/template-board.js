/**
 * Escapes text before inserting it into HTML.
 * @param {*} value - Input value.
 * @returns {string} Escaped text.
 */
function escapeBoardText(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Returns a valid CSS color for board avatars.
 * @param {string} color - Avatar color.
 * @returns {string} Valid color.
 */
function getBoardColor(color) {
  return CSS.supports("color", color || "")
    ? escapeBoardText(color)
    : "#ccc";
}

/**
 * Creates the button for saving task changes.
 * @returns {string} Button HTML.
 */
function createSaveButtonHTML() {
  return `<button onclick="saveTaskChanges()" class="okTask-btn" id="oktaskBtn">
    OK <img src="../Assets/check.png" alt="Save">
  </button>`;
}

/**
 * Creates the edit and delete buttons.
 * @returns {string} Action buttons HTML.
 */
function createEditAndDeleteButtonsHTML() {
  return `<div onclick="deleteTask()" class="delete-button">
    <img class="delete-img" src="../Assets/delete_black.png" alt="Delete Icon"/>
    <p>Delete</p>
  </div>
  <span class="line">|</span>
  <div onclick="editTaskDetails()" class="edit-button">
    <img class="edit-img" src="../Assets/edit_black.png" alt="Edit Icon"/>
    <p>Edit</p>
  </div>`;
}

/**
 * Creates the title editing field.
 * @param {string} titleText - Current task title.
 * @returns {string} Title input HTML.
 */
function generateTitleEditHTML(titleText) {
  return `<div class="input-containers">
    <p>Title</p>
    <input class="title-input" type="text" placeholder="Enter a title"
      id="editTitle" value="${escapeBoardText(titleText)}"/>
  </div>`;
}

/**
 * Creates the description editing field.
 * @param {string} descriptionText - Current description.
 * @returns {string} Description input HTML.
 */
function generateDescriptionEditHTML(descriptionText) {
  return `<div class="input-containers">
    <p>Description</p>
    <textarea class="description-input" placeholder="Enter a Description"
      id="editDescription">${escapeBoardText(descriptionText)}</textarea>
  </div>`;
}

/**
 * Creates the due date editing field.
 * @param {string} dueDateText - Current due date.
 * @returns {string} Date input HTML.
 */
function generateDueDateEditHTML(dueDateText) {
  const formattedDate = formatDateForInput(dueDateText);
  return `<div class="input-containers">
    <input class="date-input" type="date" id="editDueDate"
      value="${escapeBoardText(formattedDate)}"/>
  </div>`;
}

/**
 * Creates a subtask with completion and action controls.
 * @param {string} subtask - Subtask text.
 * @param {number} index - Subtask index.
 * @param {boolean} isChecked - Completion status.
 * @returns {string} Subtask HTML.
 */
function generateSubtaskHTML(subtask, index, isChecked) {
  return `<div class="subtask-items" id="subtask-${index}">
    <div class="subtask-add-items">
      <input type="checkbox" class="hidden" id="subtask-checkbox-${index}"
        ${isChecked ? "checked" : ""} onchange="toggleSubtaskIdCompletion(${index})">
      <span class="span-overlay"></span>
      <span class="subtask-text">${escapeBoardText(subtask)}</span>
      <div class="icons-show">
        <button class="edit-pen-subtask"><img id="edit-subtask-img" onclick="editSubtask(${index})" src="../Assets/edit_black.png" alt="Edit Icon"/></button>
        <span class="linie-subtask">|</span>
        <button class="edit-delete-subtask"><img id="delete-subtask" onclick="deleteSubtaskID(${index})" src="../Assets/delete_black.png" alt="Delete Icon"/></button>
      </div>
    </div></div>`;
}

/**
 * Creates the subtask editing field.
 * @param {string} subtaskText - Current subtask text.
 * @param {number} index - Subtask index.
 * @returns {string} Edit form HTML.
 */
function generateEditSubtaskHTML(subtaskText, index) {
  return `<div class="subtask-edit-items">
    <input type="text" value="${escapeBoardText(subtaskText)}"
      id="editSubtaskInput-${index}" class="subtask-edit-input"/>
    <button class="edit-pen-subtask">
      <img onclick="deleteSubtaskID(${index})" src="../Assets/delete_black.png" alt="Cancel"/>
    </button>
    <span class="linie-subtask">|</span>
    <button class="edit-delete-subtask">
      <img id="edit-subtask-img" onclick="saveSubtask(${index})" src="../Assets/check_blue.png" alt="Save"/>
    </button></div>`;
}

/**
 * Creates the input for adding new subtasks.
 * @returns {string} Subtask input HTML.
 */
function createAddSubtaskHTML() {
  return `<div class="add-subtask-container">
    <div class="subtask-container">
      <input oninput="toggleButtonVisibility()" class="subtask-input"
        type="text" placeholder="Add new subtask" id="newSubtask">
      <img onclick="toggleButtonVisibility(true)" id="plusButton" class="plus-img" src="../Assets/Subtasks +.png" alt="Add"/>
      <button class="add-subtask" id="confirmButton" onclick="addSubtasks()"><img src="../Assets/check_blue.png" alt="Confirm"/></button>
      <span class="linie" id="linie" onclick="cancelSubtask()">|</span>
      <button class="cancel-subtask" id="cancelTask" onclick="cancelSubtask()"><img src="../Assets/iconoir_cancel.png" alt="Cancel"/></button>
    </div></div>
    <div id="subtaskList" class="subtask-list"></div>`;
}

/**
 * Creates a selectable contact.
 * @param {Object} user - Contact data.
 * @param {number} index - Contact index.
 * @param {boolean} isChecked - Selection status.
 * @returns {string} Contact HTML.
 */
function createUserElement(user, index, isChecked) {
  return `<div class="contact ${isChecked ? "checked" : ""}" onclick="checkBoxUserTask(${index})">
    <div class="user-contact">
      <div class="user-avatar" style="background-color:${getBoardColor(user.color)}">${escapeBoardText(user.initialien)}</div>
      <span>${escapeBoardText(user.name)}</span>
    </div>
    <input type="checkbox" ${isChecked ? "checked" : ""} onclick="checkBoxUserTask(${index}, event)"/>
  </div>`;
}

/**
 * Creates the contact selection dropdown.
 * @returns {string} Dropdown HTML.
 */
function generateUserEditHTML() {
  return `<div onclick="openDropDownMenuUser()" class="drop-down">
    <div>Select contacts to assign</div>
    <div><img class="drop-down-arrow" id="drop-down-arrow-contacts"
      src="../Assets/arrow_drop_downaa (1).png" alt="Arrow down"/></div>
  </div>
  <div class="contact-list-container" id="contactList" style="display:none;"></div>
  <div id="addedUsers" class="added-users"></div>`;
}

/**
 * Creates the priority selection buttons.
 * @param {string} currentPriority - Current priority.
 * @returns {string} Priority buttons HTML.
 */
function generatePriorityButtons(currentPriority) {
  return `<div class="prio-btn-container">
    <button id="btn-urgent" class="btn-prio-urgent ${currentPriority === "urgent" ? "active" : ""}" onclick="changeColorPrioBtn('urgent')">Urgent<img id="urgent-img" src="../Assets/prio_urgent.png" alt="Urgent"/></button>
    <button id="btn-medium" class="btn-prio-medium ${currentPriority === "medium" ? "active" : ""}" onclick="changeColorPrioBtn('medium')">Medium<img id="medium-img" src="../Assets/prio_medium_Basis.png" alt="Medium"/></button>
    <button id="btn-low" class="btn-prio-low ${currentPriority === "low" ? "active" : ""}" onclick="changeColorPrioBtn('low')">Low <img id="low-img" src="../Assets/prio_low.png" alt="Low"/></button>
  </div>`;
}

/**
 * Renders a subtask inside the task overlay.
 * @param {string} subtask - Subtask text.
 * @param {number} index - Subtask index.
 * @returns {string} Overlay subtask HTML.
 */
function getSubtasksTemplateOverlay(subtask, index) {
  return `<div class="subtask-label-overlay" id="subtask-label-${index}">
    <ul id="subtask-list-${index}"><li><div class="subtask-overlay">
      <div class="input-overlay"><span class="span-overlay"></span>
        <input id="edit-subtask-${index}" class="edit-subtask" type="text" value="${escapeBoardText(subtask)}" onfocus="editSubtaskOverlay(${index})">
      </div>
      <div class="images-container" id="images-container-${index}">
        <img class="edit-subtask-img" id="edit-subtask-img-${index}" onclick="editSubtaskOverlay(${index})" src="../Assets/edit.png" alt="Edit Icon">
        <img class="confirm-subtask" id="confirm-subtask-${index}" onclick="confirmSubtask(${index})" src="../Assets/check_blue.png" style="display:none;">
        <span class="line-overlay">|</span>
        <button class="delete-btn" onclick="deleteSubtask(${index})"><img id="delete-subtask-${index}" src="../Assets/delete.png" alt="Delete Icon"></button>
      </div></div></li></ul></div>`;
}

/**
 * Renders a selectable contact in the task overlay.
 * @param {string} colorOverlay - Avatar color.
 * @param {string} initialsOverlay - Contact initials.
 * @param {Object} user - Contact data.
 * @param {number} index - Contact index.
 * @param {boolean|string} isCheckedOverlay - Selection status.
 * @returns {string} Contact HTML.
 */
function renderAddToTaskContactsOverlay(colorOverlay, initialsOverlay, user, index, isCheckedOverlay) {
  return `<div class="contact-overlay ${isCheckedOverlay ? "selected-user" : ""}" onclick="checkBoxUserTaskOverlay(${index}, event)">
    <div class="name-and-img">
      <div class="initials-circle" style="background-color:${getBoardColor(colorOverlay)}">${escapeBoardText(initialsOverlay)}</div>
      <p>${escapeBoardText(user.name)}</p>
    </div>
    <input onclick="checkBoxUserTaskOverlay(${index}, event)" type="checkbox" ${isCheckedOverlay ? "checked" : ""} name="checkbox">
  </div>`;
}

/**
 * Renders an assigned user in the task overlay.
 * @param {string} colorOverlay - Avatar color.
 * @param {string} initialsOverlay - Contact initials.
 * @returns {string} Avatar HTML.
 */
function renderAddedUsersOverlay(colorOverlay, initialsOverlay) {
  return `<div class="initials-circle" style="background-color:${getBoardColor(colorOverlay)}">
    ${escapeBoardText(initialsOverlay)}
  </div>`;
}