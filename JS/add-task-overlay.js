let dropDownArrowContactsOverlay = document.getElementById("drop-down-arrow-contacts-overlay");
let dropDownArrowCategory = document.getElementById("drop-down");
let concatListOverlay = document.getElementById("contact-listOverlay");
let selectedPriorityOverlay = "medium";
let contacStateOverlay = 1;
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
let selectedUsersAddTask = [];
let overlayTaskSaving = false;

/** Sets the contact dropdown state. @param {boolean} open - Open state. */
function setOverlayContactDropdown(open) {
  concatListOverlay.style.display = open ? "flex" : "none";
  dropDownArrowContactsOverlay.src = open
    ? "../Assets/arrow_drop_downaa.png"
    : "../Assets/arrow_drop_downaa (1).png";
  contacStateOverlay = open ? 2 : 1;
}

/** Toggles the contact dropdown. */
function openDropDownMenuUserOverlay() {
  setOverlayContactDropdown(contacStateOverlay === 1);
  if (contacStateOverlay === 2) addUserToTaskOverlay();
}

/** Sets the category dropdown state. @param {boolean} open - Open state. */
function setOverlayCategoryDropdown(open) {
  categorySelect.style.display = open ? "block" : "none";
  dropDownArrowCategory.src = open
    ? "../Assets/arrow_drop_downaa.png"
    : "../Assets/arrow_drop_downaa (1).png";
  categoryState = open ? 2 : 1;
}

/** Toggles the category dropdown. */
function openDropDownMenuCategory() {
  setOverlayCategoryDropdown(categoryState === 1);
}

/** Renders a contact row in the overlay. @param {Object} user - Contact. @param {number} index - Contact index. @returns {string} HTML markup. */
function renderOverlayContactRow(user, index) {
  const checked = selectedUsersAddTask.includes(user) ? "checked" : "";
  const selectedClass = checked ? "selected-user" : "";
  return renderAddToTaskContactsOverlay(
    user.color, user.initialien, user, index, checked, selectedClass,
  );
}

/** Renders the overlay contact list. */
function addUserToTaskOverlay() {
  if (!concatListOverlay) return;
  concatListOverlay.innerHTML = "";
  for (let index = 0; index < loadedContacts.length; index++) {
    const markup = renderOverlayContactRow(loadedContacts[index], index);
    concatListOverlay.insertAdjacentHTML("beforeend", markup);
  }
}

/** Updates the selected user list. @param {Object} user - Contact. @param {boolean} checked - Selection state. */
function updateOverlayUserSelection(user, checked) {
  const index = selectedUsersAddTask.indexOf(user);
  if (checked && index === -1) selectedUsersAddTask.push(user);
  if (!checked && index !== -1) selectedUsersAddTask.splice(index, 1);
}

/** Handles a contact or checkbox click. @param {number} index - Contact index. @param {Event} event - Click event. */
function checkBoxUserTaskOverlay(index, event) {
  event?.stopPropagation();
  const user = loadedContacts[index];
  const row = concatListOverlay?.querySelectorAll(".contact-overlay")[index];
  const checkbox = row?.querySelector('input[type="checkbox"]');
  if (!user || !row || !checkbox) return;
  if (event?.target?.tagName !== "INPUT") checkbox.checked = !checkbox.checked;
  updateOverlayUserSelection(user, checkbox.checked);
  row.classList.toggle("selected-user", checkbox.checked);
  addedUsersOverlay();
}

/** Renders the additional-user counter. @param {HTMLElement} container - Avatar container. */
function renderOverlayRemainingUsers(container) {
  const remaining = selectedUsersAddTask.length - 4;
  if (remaining > 0) {
    container.insertAdjacentHTML("beforeend", renderAddedUsersPlaceholder(`+${remaining}`));
  }
}

/** Displays selected user avatars. */
function addedUsersOverlay() {
  const container = document.getElementById("addedUersOverlay");
  if (!container) return;
  container.innerHTML = "";
  for (const user of selectedUsersAddTask.slice(0, 4)) {
    const markup = renderAddedUsersOverlay(user.color, user.initialien);
    container.insertAdjacentHTML("beforeend", markup);
  }
  renderOverlayRemainingUsers(container);
}

/** Clears the main form inputs. */
function resetOverlayTaskInputs() {
  title.value = "";
  description.value = "";
  date.value = "";
}

/** Clears selected contacts and resets their dropdown. */
function resetOverlayTaskUsers() {
  selectedUsersAddTask = [];
  addedUsersOverlay();
  setOverlayContactDropdown(false);
  addUserToTaskOverlay();
}

/** Clears selected category and resets its dropdown. */
function resetOverlayTaskCategory() {
  selectedCategory = "";
  selectedCategoryElement.textContent = "Select task category";
  setOverlayCategoryDropdown(false);
}

/** Clears the overlay subtask draft. */
function resetOverlayTaskSubtasks() {
  subtaskListOverlay = [];
  document.getElementById("newSubtaskOverlay").value = "";
  renderSubtasksOverlay();
  toggleButtonVisibilityOverlay(false);
}

/** Clears all overlay validation messages. */
function resetOverlayTaskErrors() {
  clearTitleError();
  clearDescriptionError();
  clearDateError();
  setOverlayFieldError(categoryError, "");
}

/** Resets the complete task overlay. */
function clearTask() {
  if (overlayTaskSaving) return;
  resetOverlayTaskInputs();
  resetOverlayTaskUsers();
  resetOverlayTaskCategory();
  resetOverlayTaskSubtasks();
  changeColorPrioBtnOverlay("medium");
  resetOverlayTaskErrors();
}

/** Selects a task category. @param {string} category - Category. */
function selectCategory(category) {
  if (!["Technical Task", "User Story"].includes(category)) return;
  selectedCategory = category;
  selectedCategoryElement.textContent = category;
  setOverlayFieldError(categoryError, "");
  setOverlayCategoryDropdown(false);
}

/** Collects only required assigned-user fields. @param {Array} users - Contacts. @returns {Array} Assigned users. */
function getOverlayAssignedUsers(users) {
  const assignedUsers = [];
  for (const user of users) {
    assignedUsers.push({ name: user.name, color: user.color });
  }
  return assignedUsers;
}

/** Creates an internal overlay ticket. @param {string} title - Title. @param {string} description - Description. @param {string} dueDate - Date. @param {string} priority - Priority. @param {string} category - Category. @param {Array} subtaskListOverlay - Subtasks. @param {Array} selectedUsersAddTask - Users. @returns {Object} Ticket. */
function createNewTask(title, description, dueDate, priority, category, subtaskListOverlay, selectedUsersAddTask) {
  return createInternalTicket({
    title, description, dueDate, priority, category,
    subtasks: [...subtaskListOverlay],
    completedSubtasks: [],
    totalSubtasks: subtaskListOverlay.length,
    assignedUsers: getOverlayAssignedUsers(selectedUsersAddTask),
  });
}

/** Saves a new ticket locally. @param {string} columnId - Column ID. @param {Object} newTask - Ticket. */
function saveTaskToLocalStorageOverlay(columnId, newTask) {
  const tasks = getTasksFromStorage(columnId);
  if (findTaskById(tasks, newTask.id)) return;
  tasks.push(newTask);
  saveTasksToStorage(columnId, tasks);
}

/** Checks if a valid category is selected. @returns {boolean} Validation result. */
function isCategorySelected() {
  return ["Technical Task", "User Story"].includes(selectedCategory);
}

/** Displays or clears a field error. @param {HTMLElement} element - Error element. @param {string} message - Error text. */
function setOverlayFieldError(element, message) {
  if (!element) return;
  element.textContent = message;
  element.style.display = message ? "flex" : "none";
}

/** Validates a required field. @param {string} value - Input value. @param {HTMLElement} error - Error element. @param {string} message - Error text. @returns {boolean} Valid field. */
function validateOverlayField(value, error, message) {
  const valid = Boolean(value.trim());
  setOverlayFieldError(error, valid ? "" : message);
  return valid;
}

/** Validates the selected category. @returns {boolean} Valid category. */
function validateOverlayCategory() {
  const valid = isCategorySelected();
  setOverlayFieldError(categoryError, valid ? "" : "Bitte wählen Sie eine Kategorie für die Aufgabe aus");
  return valid;
}

/** Validates the overlay form and starts saving. */
function checkAddTaks() {
  if (overlayTaskSaving) return;
  const validTitle = validateOverlayField(title.value, titleError, "Bitte Fügen Sie einen Titel hinzu");
  const validDescription = validateOverlayField(
    description.value, descriptionError, "Bitte Fügen Sie eine Beschreibung hinzu",
  );
  const validDate = validateOverlayField(date.value, dateError, "Bitte ein Datum auswählen");
  const validCategory = validateOverlayCategory();
  if (validTitle && validDescription && validDate && validCategory) {
    return addTaskMsg();
  }
}

/** Clears the title validation error. */
function clearTitleError() {
  setOverlayFieldError(titleError, "");
}

/** Clears the description validation error. */
function clearDescriptionError() {
  setOverlayFieldError(descriptionError, "");
}

/** Clears the date validation error. */
function clearDateError() {
  setOverlayFieldError(dateError, "");
}

/** Builds a ticket from current overlay inputs. @returns {Object} Ticket. */
function createOverlayTaskFromForm() {
  return createNewTask(
    getFormInputValue("title-input"),
    getFormInputValue("description"),
    getFormInputValue("date-input"),
    selectedPriorityOverlay || "medium",
    selectedCategory, subtaskListOverlay, selectedUsersAddTask,
  );
}

/** Updates the saving state. @param {boolean} saving - Saving state. */
function setOverlayTaskSaving(saving) {
  overlayTaskSaving = saving;
  const button = document.querySelector("#hero .creatTask-btn");
  if (button) button.disabled = saving;
}

/** Saves a new overlay task in Triage. */
async function addTask() {
  if (overlayTaskSaving) return;
  setOverlayTaskSaving(true);
  try {
    const task = createOverlayTaskFromForm();
    await saveTaskToFirebase(task);
    saveTaskToLocalStorageOverlay("triage", task);
    window.location.href = "board.html";
  } catch (error) {
    alert("Task could not be saved: " + error.message);
  } finally {
    setOverlayTaskSaving(false);
  }
}

/** Saves the validated task. */
async function addTaskMsg() {
  await addTask();
}

/** Clears and closes the overlay. */
function closeOverlay() {
  if (overlayTaskSaving) return;
  clearTask();
  const hero = document.getElementById("hero");
  if (hero) hero.style.display = "none";
}