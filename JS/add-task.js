let dropDownArrowContacts = document.getElementById("drop-down-arrow-contacts");
let dropDownArrowCategory = document.getElementById("drop-down");
let concatList = document.getElementById("contact-list");
let selectedUsers = [];
let selectedPriority = "medium";
let contacState = 1;
let categoryState = 1;
let selectedCategory = "";
const categorySelect = document.getElementById("categorySelect");
const selectedCategoryElement = document.getElementById("selected-category");
let body = document.getElementById("body");
let title = document.getElementById("title-input");
let description = document.getElementById("description");
let date = document.getElementById("date-input");
let titleError = document.getElementById("title-error");
let descriptionError = document.getElementById("description-error");
let dateError = document.getElementById("date-error");
let categoryError = document.getElementById("category-error");
let isSavingTask = false;

/** Sets a dropdown's visibility and arrow. @param {HTMLElement} list - Dropdown. @param {HTMLElement} arrow - Arrow. @param {boolean} opened - Open state. @param {string} display - Open display style. */
function setTaskDropdown(list, arrow, opened, display) {
  if (list) list.style.display = opened ? display : "none";
  if (!arrow) return;
  arrow.src = opened
    ? "../Assets/arrow_drop_downaa.png"
    : "../Assets/arrow_drop_downaa (1).png";
}

/** Updates the contact dropdown. @param {boolean} opened - Open state. */
function setTaskContactDropdown(opened) {
  contacState = opened ? 2 : 1;
  setTaskDropdown(concatList, dropDownArrowContacts, opened, "flex");
  if (opened) addUserToTask();
}

/** Updates the category dropdown. @param {boolean} opened - Open state. */
function setTaskCategoryDropdown(opened) {
  categoryState = opened ? 2 : 1;
  setTaskDropdown(categorySelect, dropDownArrowCategory, opened, "block");
}

/** Toggles the contact dropdown. */
function openDropDownMenuUser() {
  setTaskContactDropdown(contacState === 1);
}

/** Toggles the category dropdown. */
function openDropDownMenuCategory() {
  setTaskCategoryDropdown(categoryState === 1);
}

/** Renders contacts with their current selection state. */
function addUserToTask() {
  if (!concatList) return;
  concatList.innerHTML = "";
  for (const [index, user] of loadedContacts.entries()) {
    const checked = selectedUsers.includes(user);
    concatList.innerHTML += renderAddToTaskContacts(
      user.color, user.initialien, user, index,
      checked ? "checked" : "", checked ? "selected-user" : ""
    );
  }
}

/** Updates the selected contacts. @param {Object} user - Contact. @param {boolean} checked - Selection state. */
function updateTaskUserSelection(user, checked) {
  if (checked && !selectedUsers.includes(user)) {
    selectedUsers.push(user);
  } else if (!checked) {
    selectedUsers = selectedUsers.filter((item) => item !== user);
  }
}

/** Handles contact selection. @param {number} index - Contact index. @param {Event} event - Click event. */
function checkBoxUserTask(index, event) {
  event?.stopPropagation();
  const user = loadedContacts[index];
  const contact = concatList?.querySelectorAll(".contact")[index];
  const checkbox = contact?.querySelector('input[type="checkbox"]');
  if (!user || !checkbox) return;
  if (event?.target?.tagName !== "INPUT") checkbox.checked = !checkbox.checked;
  updateTaskUserSelection(user, checkbox.checked);
  contact.classList.toggle("selected-user", checkbox.checked);
  addedUsers();
}

/** Displays up to four selected contact avatars. */
function addedUsers() {
  const container = document.getElementById("addedUers");
  if (!container) return;
  container.innerHTML = "";
  for (const user of selectedUsers.slice(0, 4)) {
    container.innerHTML += renderAddedUsers(user.color, user.initialien);
  }
  if (selectedUsers.length > 4) {
    container.innerHTML += renderAddedUsersPlaceholder(
      `+${selectedUsers.length - 4}`
    );
  }
}

/** Resets the task input fields. */
function resetTaskInputFields() {
  title.value = "";
  description.value = "";
  date.value = "";
  selectedCategory = "";
  selectedCategoryElement.textContent = "Select task category";
  clearTitleError();
  clearDescriptionError();
  clearDateError();
  setTaskFieldError(categoryError, "");
}

/** Resets assigned contacts and subtasks. */
function resetTaskSelections() {
  selectedUsers = [];
  subtaskList.length = 0;
  addedUsers();
  addUserToTask();
  cancelSubtask();
  renderSubtasks();
}

/** Clears the entire task form. */
function clearTask() {
  if (isSavingTask) return;
  resetTaskInputFields();
  resetTaskSelections();
  changeColorPrioBtn("medium");
  setTaskContactDropdown(false);
  setTaskCategoryDropdown(false);
}

/** Selects a task category. @param {string} category - Selected category. */
function selectCategory(category) {
  if (!["Technical Task", "User Story"].includes(category)) return;
  selectedCategory = category;
  selectedCategoryElement.textContent = category;
  setTaskFieldError(categoryError, "");
  setTaskCategoryDropdown(false);
}

/** Reads the completion state of a new subtask. @param {number} index - Subtask index. @returns {boolean} Completion state. */
function toggleSubtaskCompletion(index) {
  const checkbox = document.getElementById(`subtask-checkbox-${index}`);
  const subtask = subtaskList[index];
  if (!checkbox || subtask == null) return false;
  if (typeof subtask === "object") subtask.completed = checkbox.checked;
  return checkbox.checked;
}

/** Collects completed subtask indices. @param {Array} subtasks - Subtask list. @returns {number[]} Completed indices. */
function getNewTaskCompletedSubtasks(subtasks) {
  const completed = [];
  for (const [index, subtask] of subtasks.entries()) {
    const checkbox = document.getElementById(`subtask-checkbox-${index}`);
    if (checkbox ? checkbox.checked : subtask?.completed) {
      completed.push(index);
    }
  }
  return completed;
}

/** Creates an internal task with creator metadata. @param {string} title - Title. @param {string} description - Description. @param {string} dueDate - Due date. @param {string} priority - Priority. @param {string} category - Category. @param {Array} subtaskList - Subtasks. @param {Array} selectedUsers - Assigned contacts. @returns {Object} New task. */
function createNewTask(title, description, dueDate, priority, category, subtaskList, selectedUsers) {
  return createInternalTicket({
    title, description, dueDate, priority, category,
    subtasks: [...subtaskList],
    completedSubtasks: getNewTaskCompletedSubtasks(subtaskList),
    totalSubtasks: subtaskList.length,
    assignedUsers: selectedUsers.map(getTaskAssignedUser),
  });
}

/** Converts a contact to an assigned user. @param {Object} user - Contact. @returns {Object} Assigned user. */
function getTaskAssignedUser(user) {
  return { name: user.name, color: user.color || "#3498db" };
}

/** Stores a task locally. @param {string} columnId - Column ID. @param {Object} newTask - New task. */
function saveTaskToLocalStorage(columnId, newTask) {
  const tasks = JSON.parse(localStorage.getItem(columnId)) || [];
  tasks.push(newTask);
  localStorage.setItem(columnId, JSON.stringify(tasks));
}

/** Checks whether a category is selected. @returns {boolean} Valid category. */
function isCategorySelected() {
  return ["Technical Task", "User Story"].includes(selectedCategory);
}

/** Updates a validation message. @param {HTMLElement} element - Error element. @param {string} message - Error text. */
function setTaskFieldError(element, message) {
  if (!element) return;
  element.textContent = message;
  element.style.display = message ? "flex" : "none";
}

/** Validates a required field. @param {HTMLElement} input - Input. @param {HTMLElement} error - Error element. @param {string} message - Error text. @returns {boolean} Valid field. */
function validateTaskField(input, error, message) {
  const valid = Boolean(input?.value.trim());
  setTaskFieldError(error, valid ? "" : message);
  return valid;
}

/** Validates the task category. @returns {boolean} Valid category. */
function validateTaskCategory() {
  const valid = isCategorySelected();
  const message = "Bitte wählen Sie eine Kategorie für die Aufgabe aus";
  setTaskFieldError(categoryError, valid ? "" : message);
  return valid;
}

/** Validates all required inputs before saving. @returns {Promise<void>|undefined} Save operation. */
function checkAddTaks() {
  if (isSavingTask) return;
  const results = [
    validateTaskField(title, titleError, "Bitte fügen Sie einen Titel hinzu"),
    validateTaskField(description, descriptionError, "Bitte fügen Sie eine Beschreibung hinzu"),
    validateTaskField(date, dateError, "Bitte ein Datum auswählen"),
    validateTaskCategory(),
  ];
  if (results.every(Boolean)) return addTaskMsg();
}

/** Clears the title error message. */
function clearTitleError() {
  setTaskFieldError(titleError, "");
}

/** Clears the description error message. */
function clearDescriptionError() {
  setTaskFieldError(descriptionError, "");
}

/** Clears the due date error message. */
function clearDateError() {
  setTaskFieldError(dateError, "");
}

/** Builds a task from the current form. @returns {Object} New task. */
function getNewTaskFromForm() {
  return createNewTask(
    getFormInputValue("title-input"), getFormInputValue("description"),
    getFormInputValue("date-input"), selectedPriority,
    selectedCategory, subtaskList, selectedUsers
  );
}

/** Saves a task to Firebase, caches it and opens the board. @param {Object} task - New task. */
async function saveNewTaskAndOpenBoard(task) {
  await saveTaskToFirebase(task);
  try {
    saveTaskToLocalStorage("triage", task);
  } catch (error) {
    console.warn("Task saved, but local cache failed:", error);
  }
  window.location.href = "board.html";
}

/** Creates and saves a new task while preventing duplicate submissions. */
async function addTask() {
  if (isSavingTask) return;
  isSavingTask = true;
  try {
    await saveNewTaskAndOpenBoard(getNewTaskFromForm());
  } catch (error) {
    alert("Task could not be saved: " + error.message);
    isSavingTask = false;
  }
}

/** Starts the task save operation. */
async function addTaskMsg() {
  await addTask();
}

/** Closes dropdowns when clicking outside them. @param {Event} event - Click event. */
function handleTaskBodyClick(event) {
  if (!event.target.closest("#input-contacts")) {
    setTaskContactDropdown(false);
  }
  if (!event.target.closest("#input-category")) {
    setTaskCategoryDropdown(false);
  }
}

/** Initializes the task form after the page loads. */
function initAddTaskForm() {
  renderSubtasks();
  body?.addEventListener("click", handleTaskBodyClick);
}

document.addEventListener("DOMContentLoaded", initAddTaskForm);