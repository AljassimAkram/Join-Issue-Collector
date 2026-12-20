/** Enables user editing in the task modal. */
function enableUserEdit() {
  const container = document.getElementById("modalAssignedUsers");
  if (!container) return;
  container.innerHTML = generateUserEditHTML();
  renderDropdownUsers(loadedContacts, selectedUsers);
  addedUsers();
}

/** Gets the current task. @returns {Object|null} Current task. */
function getCurrentTask() {
  const data = getTaskColumnAndIndex(currentTaskId);
  return data ? data.tasks[data.taskIndex] : null;
}

/** Clears the contact dropdown. */
function clearContactList() {
  const container = document.getElementById("contactList");
  if (container) container.innerHTML = "";
}

/** Checks if a user is selected. @param {Object} user - Contact. @param {Array} selectedUsers - Assigned users. @returns {boolean} Selection state. */
function isUserSelected(user, selectedUsers) {
  for (const selected of selectedUsers) {
    if (selected.name === user.name) return true;
  }
  return false;
}

/** Renders contacts in the dropdown. @param {Array} loadedContacts - Contacts. @param {Array} selectedUsers - Assigned users. */
function renderUserList(loadedContacts, selectedUsers) {
  const container = document.getElementById("contactList");
  if (!container) return;
  for (let index = 0; index < loadedContacts.length; index++) {
    const user = loadedContacts[index];
    const checked = isUserSelected(user, selectedUsers);
    const markup = createUserElement(user, index, checked);
    container.insertAdjacentHTML("beforeend", markup);
  }
}

/** Refreshes the contact dropdown. @param {Array} loadedContacts - Contacts. @param {Array} selectedUsers - Assigned users. */
function renderDropdownUsers(loadedContacts, selectedUsers) {
  clearContactList();
  renderUserList(loadedContacts, selectedUsers);
}

/** Gets up to two initials from a name. @param {string} name - Full name. @returns {string} Initials. */
function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/);
  const first = parts[0]?.charAt(0) || "";
  const second = parts[1]?.charAt(0) || "";
  return (first + second).toUpperCase() || "?";
}

/** Adds a user without duplicates. @param {string} userName - Name. @param {string} userColor - Color. */
function addUserToTask(userName, userColor) {
  if (!userName || !userColor) {
    console.error("User name or color is missing.");
    return;
  }
  const user = { name: userName, color: userColor };
  if (!isUserSelected(user, selectedUsers)) selectedUsers.push(user);
  renderDropdownUsers(loadedContacts, selectedUsers);
  addedUsers();
}

/** Removes a selected user by name. @param {string} name - User name. */
function removeSelectedTaskUser(name) {
  const users = [];
  for (const user of selectedUsers) {
    if (user.name !== name) users.push(user);
  }
  selectedUsers = users;
}

/** Updates a user's selection state. @param {Object} user - Contact. @param {HTMLInputElement} checkbox - Checkbox. @param {HTMLElement} contactElement - Contact row. */
function toggleUserSelection(user, checkbox, contactElement) {
  if (checkbox.checked) {
    if (!isUserSelected(user, selectedUsers)) selectedUsers.push(user);
  } else {
    removeSelectedTaskUser(user.name);
  }
  contactElement.classList.toggle("checked", checkbox.checked);
}

/** Handles a contact or checkbox click. @param {number} index - Contact index. @param {Event} event - Click event. */
function checkBoxUserTask(index, event) {
  const inputClicked = event?.target?.tagName === "INPUT";
  if (inputClicked) event.stopPropagation();
  const container = document.getElementById("contactList");
  const user = loadedContacts[index];
  const row = container?.querySelectorAll(".contact")[index];
  const checkbox = row?.querySelector('input[type="checkbox"]');
  if (!user || !row || !checkbox) return;
  if (!inputClicked) checkbox.checked = !checkbox.checked;
  toggleUserSelection(user, checkbox, row);
  addedUsers();
}

/** Creates an assigned user's avatar. @param {Object} user - Assigned user. @returns {HTMLElement} Avatar. */
function createAssignedTaskAvatar(user) {
  const avatar = document.createElement("div");
  avatar.className = "user-avatar";
  avatar.style.backgroundColor = getBoardColor(user.color || "#ccc");
  avatar.textContent = getInitials(user.name);
  return avatar;
}

/** Renders up to four selected users. */
function renderUserAvatars() {
  const container = document.getElementById("addedUsers");
  if (!container) return;
  container.innerHTML = "";
  for (const user of selectedUsers.slice(0, 4)) {
    container.appendChild(createAssignedTaskAvatar(user));
  }
}

/** Displays the number of additional selected users. */
function renderRemainingUsersCount() {
  const container = document.getElementById("addedUsers");
  if (!container || selectedUsers.length <= 4) return;
  const avatar = document.createElement("div");
  avatar.className = "user-avatar remaining-users-circle";
  avatar.textContent = `+${selectedUsers.length - 4}`;
  container.appendChild(avatar);
}

/** Refreshes all assigned user avatars. */
function addedUsers() {
  renderUserAvatars();
  renderRemainingUsersCount();
}

/** Toggles the contact dropdown. */
function openDropDownMenuUser() {
  const container = document.getElementById("contactList");
  const arrow = document.getElementById("drop-down-arrow-contacts");
  if (!container || !arrow) return;
  const opening = !container.style.display || container.style.display === "none";
  container.style.display = opening ? "block" : "none";
  arrow.src = opening
    ? "../Assets/arrow_drop_downaa.png"
    : "../Assets/arrow_drop_downaa (1).png";
}

/** Collects selected user data for storage. @returns {Array<Object>} Assigned users. */
function gatherSelectedUsers() {
  const users = [];
  for (const user of selectedUsers) {
    users.push({ name: user.name, color: user.color });
  }
  return users;
}

/** Finds a task's column and index. @param {string} taskId - Task ID. @returns {Object|null} Task location. */
function getTaskColumnAndIndex(taskId) {
  for (const column of BOARD_COLUMNS) {
    const tasks = getTasksFromStorage(column);
    for (let taskIndex = 0; taskIndex < tasks.length; taskIndex++) {
      if (tasks[taskIndex].id === taskId) {
        return { column, taskIndex, tasks };
      }
    }
  }
  return null;
}

/** Merges updated task fields into local storage. @param {Object} updatedTask - Updated fields. @returns {string|null} Column ID. */
function updateTaskInLocalStorage(updatedTask) {
  const data = getTaskColumnAndIndex(updatedTask.id);
  if (!data) return null;
  const { column, taskIndex, tasks } = data;
  const original = tasks[taskIndex];
  tasks[taskIndex] = { ...original, ...updatedTask };
  if (updatedTask.completedSubtasks === undefined) {
    tasks[taskIndex].completedSubtasks = original.completedSubtasks;
  }
  saveTasksToStorage(column, tasks);
  return column;
}

/** Reloads the current task details. */
function reloadTaskDetails() {
  closeTaskModal();
  openTaskDetails(currentTaskId);
}

/** Replaces an element's class. @param {HTMLElement} element - Element. @param {string} removeClass - Old class. @param {string} addClass - New class. */
function toggleClass(element, removeClass, addClass) {
  if (!element) return;
  element.classList.remove(removeClass);
  element.classList.add(addClass);
}

/** Switches the modal layout between view and edit mode. @param {boolean} isEditMode - Edit mode state. */
function toggleModalLayout(isEditMode) {
  const dueDate = document.querySelector(".modalDueDate, .modalsDueDate");
  const priority = document.querySelector(".modalPriority, .modalsPriority");
  toggleClass(
    dueDate, isEditMode ? "modalDueDate" : "modalsDueDate",
    isEditMode ? "modalsDueDate" : "modalDueDate",
  );
  toggleClass(
    priority, isEditMode ? "modalPriority" : "modalsPriority",
    isEditMode ? "modalsPriority" : "modalPriority",
  );
}