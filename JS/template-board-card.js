/**
 * Renders a complete board task card.
 * @param {Object} task - Board ticket.
 * @returns {string} Task card HTML.
 */
function renderTask(task) {
  if (!isValidBoardTicketId(task?.id)) return "";
  return `
    <div class="user-card" draggable="${window.innerWidth > 830}" id="${task.id}" ondragstart="drag(event)" onclick="openTaskDetails('${task.id}')">
      <div class="user-story-card todo">
        ${renderBoardCardHeader(task)}
        <h4>${escapeBoardText(task.title)}</h4>
        <p>${escapeBoardText(task.description)}</p>
        ${renderBoardCardProgress(task)}
        ${renderBoardCardFooter(task)}
      </div>
    </div>`;
}

/**
 * Renders the category and movement controls.
 * @param {Object} task - Board ticket.
 * @returns {string} Card header HTML.
 */
function renderBoardCardHeader(task) {
  const technical = task.category === "Technical Task";
  const category = technical ? "Technical Task" : "User Story";
  const categoryClass = technical ? "technical-task" : "user-story";
  return `
    <div class="progress-container">
      <h3 class="category-label ${categoryClass}">${category}</h3>
      ${renderBoardMoveMenu(task.id)}
    </div>`;
}

/**
 * Renders the menu for moving a task between columns.
 * @param {string} id - Validated ticket ID.
 * @returns {string} Movement menu HTML.
 */
function renderBoardMoveMenu(id) {
  return `
    <div class="move-task-area">
      <button class="move-task-button" onclick="toggleMoveMenu('${id}', event)">
        <img class="move-task-icon" src="../Assets/move-task.png" alt="Move task">
      </button>
      <div class="move-task-menu" id="move-menu-${id}">
        <strong>Move to</strong>
        <button onclick="moveTask('${id}', 'previous', event)">↑ Previous</button>
        <button onclick="moveTask('${id}', 'next', event)">↓ Next</button>
      </div>
    </div>`;
}

/**
 * Counts valid completed subtasks without duplicates.
 * @param {Object} task - Board ticket.
 * @param {number} total - Number of subtasks.
 * @returns {number} Completed subtask count.
 */
function getBoardCardCompletedCount(task, total) {
  const completed = Array.isArray(task.completedSubtasks)
    ? task.completedSubtasks : [];
  const valid = completed.filter(index =>
    Number.isInteger(index) && index >= 0 && index < total
  );
  return new Set(valid).size;
}

/**
 * Renders the task's subtask progress.
 * @param {Object} task - Board ticket.
 * @returns {string} Progress bar HTML.
 */
function renderBoardCardProgress(task) {
  const total = Array.isArray(task.subtasks) ? task.subtasks.length : 0;
  const completed = getBoardCardCompletedCount(task, total);
  const percent = total ? completed / total * 100 : 0;
  return `
    <div class="progress-container" id="progress-bar-${task.id}" style="display: ${total ? "flex" : "none"};">
      <div class="progress-bar">
        <div class="progress" style="width: ${percent}%"></div>
      </div>
      <span class="subtasks">${completed}/${total} Subtasks</span>
    </div>`;
}

/**
 * Renders assigned users and priority.
 * @param {Object} task - Board ticket.
 * @returns {string} Card footer HTML.
 */
function renderBoardCardFooter(task) {
  return `
    <div class="user-container">
      <div class="user-avatar-container">
        ${renderBoardCardAvatars(task.assignedUsers)}
      </div>
      <p>${renderBoardCardPriority(task.priority)}</p>
    </div>`;
}

/**
 * Renders up to four assigned user avatars.
 * @param {Array<Object>} users - Assigned users.
 * @returns {string} Avatar list HTML.
 */
function renderBoardCardAvatars(users) {
  const contacts = Array.isArray(users)
    ? users.filter(user => user && typeof user.name === "string")
    : [];
  const avatars = contacts.slice(0, 4).map(renderBoardCardAvatar).join("");
  const remaining = contacts.length - 4;
  return avatars + (remaining > 0
    ? `<div class="user-avatar remaining-users-circle">+${remaining}</div>`
    : "");
}

/**
 * Gets a user's initials for the board card.
 * @param {string} name - User name.
 * @returns {string} Uppercase initials.
 */
function getBoardCardInitials(name) {
  return String(name || "").trim().split(/\s+/)
    .map(part => part.charAt(0)).join("").toUpperCase();
}

/**
 * Renders a single assigned user avatar.
 * @param {Object} user - Assigned user.
 * @returns {string} Avatar HTML.
 */
function renderBoardCardAvatar(user) {
  const initials = escapeBoardText(getBoardCardInitials(user.name));
  const color = getBoardColor(user.color);
  return `<div class="user-avatar" style="background-color: ${color};">${initials}</div>`;
}

/**
 * Renders a priority icon using the existing board assets.
 * @param {string} priority - Ticket priority.
 * @returns {string} Priority HTML.
 */
function renderBoardCardPriority(priority) {
  const icons = {
    urgent: ["prio_urgent.png", "Urgent Priority"],
    medium: ["prio_medium_orang.png", "Medium Priority"],
    low: ["prio_low.png", "Low Priority"],
  };
  const level = String(priority || "").toLowerCase();
  const [file, alt] = Object.hasOwn(icons, level) ? icons[level] : icons.medium;
  return `<img src="../Assets/${file}" alt="${alt}">`;
}