let subtaskList = [];
let completedSubtasktask = [];

/** Gets a copy of task subtask data. @param {Object} task - Task. @returns {Object} Subtask data. */
function getTaskSubtasks(task) {
  if (!task) return { subtasks: [], completedSubtasks: [] };
  return {
    subtasks: Array.isArray(task.subtasks) ? [...task.subtasks] : [],
    completedSubtasks: Array.isArray(task.completedSubtasks)
      ? [...task.completedSubtasks]
      : [],
  };
}

/** Initializes the subtask editor with draft data. */
function enableSubtaskEdit() {
  const container = document.getElementById("modalSubtasks");
  if (!container) return;
  const { subtasks, completedSubtasks } = getTaskSubtasks(getCurrentTask());
  subtaskList = subtasks;
  completedSubtasktask = completedSubtasks;
  container.innerHTML = createAddSubtaskHTML();
  renderExistingSubtasks();
}

/** Renders subtasks in edit mode. */
function renderExistingSubtasks() {
  const container = document.getElementById("subtaskList");
  if (!container) return;
  container.innerHTML = "";
  for (let index = 0; index < subtaskList.length; index++) {
    const checked = completedSubtasktask.includes(index);
    const markup = generateSubtaskHTML(subtaskList[index], index, checked);
    container.insertAdjacentHTML("beforeend", markup);
  }
}

/** Checks if a draft subtask index exists. @param {number} index - Subtask index. @returns {boolean} Valid index. */
function isValidSubtaskIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < subtaskList.length;
}

/** Toggles a draft subtask's completion status. @param {number} subtaskIndex - Subtask index. */
function toggleSubtaskIdCompletion(subtaskIndex) {
  if (!isValidSubtaskIndex(subtaskIndex)) return;
  const draft = { completedSubtasks: completedSubtasktask };
  updateSubtaskCompletion(draft, subtaskIndex);
  completedSubtasktask = draft.completedSubtasks;
  renderExistingSubtasks();
}

/** Adds a subtask to the current draft. */
function addSubtasks() {
  const input = document.getElementById("newSubtask");
  if (!input) return;
  const text = input.value.trim();
  if (!text) {
    alert("Please enter a valid subtask!");
    return;
  }
  subtaskList.push(text);
  renderExistingSubtasks();
  input.value = "";
  toggleButtonVisibility(false);
}

/** Adjusts completed indices after deletion. @param {number} removedIndex - Deleted index. */
function adjustCompletedSubtaskIndices(removedIndex) {
  const completed = [];
  for (const index of completedSubtasktask) {
    if (index === removedIndex) continue;
    completed.push(index > removedIndex ? index - 1 : index);
  }
  completedSubtasktask = completed;
}

/** Removes a subtask from the draft. @param {number} index - Subtask index. */
function deleteSubtaskID(index) {
  if (!isValidSubtaskIndex(index)) return;
  subtaskList.splice(index, 1);
  adjustCompletedSubtaskIndices(index);
  renderExistingSubtasks();
}

/** Opens an individual subtask editor. @param {number} index - Subtask index. */
function editSubtask(index) {
  const item = document.getElementById(`subtask-${index}`);
  if (!item || !isValidSubtaskIndex(index)) return;
  item.innerHTML = generateEditSubtaskHTML(subtaskList[index], index);
}

/** Saves an individual subtask in the draft. @param {number} index - Subtask index. */
function saveSubtask(index) {
  const input = document.getElementById(`editSubtaskInput-${index}`);
  if (!input || !isValidSubtaskIndex(index)) return;
  const text = input.value.trim();
  if (!text) {
    alert("Please enter a valid subtask!");
    return;
  }
  subtaskList[index] = text;
  renderExistingSubtasks();
}

/** Restores the original subtask text. @param {number} index - Subtask index. @param {string} originalText - Original text. */
function cancelEditSubtask(index, originalText) {
  if (!isValidSubtaskIndex(index)) return;
  if (typeof originalText === "string") subtaskList[index] = originalText;
  renderExistingSubtasks();
}

/** Clears the new subtask input. */
function cancelSubtask() {
  const input = document.getElementById("newSubtask");
  if (input) input.value = "";
  toggleButtonVisibility(false);
}

/** Shows progress only for tasks with subtasks. @param {Object} task - Task. */
function showSubtaskProgress(task) {
  const container = document.getElementById(`progress-bar-${task.id}`);
  if (!container) return;
  const hasSubtasks = Array.isArray(task.subtasks) && task.subtasks.length > 0;
  container.style.display = hasSubtasks ? "flex" : "none";
}

/** Displays subtasks in the task modal. @param {Object} task - Task. */
function updateModalSubtasks(task) {
  const container = document.getElementById("modalSubtasks");
  if (!container) return;
  container.innerHTML = "";
  const data = getTaskSubtasks(task);
  if (!data.subtasks.length) {
    displayNoSubtasksMessage(container);
    return;
  }
  renderSubtasks({ ...task, ...data }, container);
}

/** Displays an empty subtask message. @param {HTMLElement} container - Target container. */
function displayNoSubtasksMessage(container) {
  container.innerHTML = "<p>Keine Subtasks vorhanden</p>";
}

/** Renders subtasks in view mode. @param {Object} task - Task. @param {HTMLElement} container - Target container. */
function renderSubtasks(task, container) {
  for (let index = 0; index < task.subtasks.length; index++) {
    const item = createSubtaskElement(task, task.subtasks[index], index);
    container.appendChild(item);
  }
}

/** Creates a subtask row. @param {Object} task - Task. @param {string} subtask - Text. @param {number} index - Subtask index. @returns {HTMLElement} Row. */
function createSubtaskElement(task, subtask, index) {
  const element = document.createElement("div");
  element.classList.add("subtask-item");
  element.appendChild(createCheckbox(task, index));
  element.appendChild(createSubtaskText(subtask));
  return element;
}

/** Enables or disables view-mode subtask checkboxes. @param {NodeList|Array} checkboxes - Checkboxes. @param {boolean} disabled - Disabled state. */
function setViewSubtaskCheckboxesDisabled(checkboxes, disabled) {
  for (const checkbox of checkboxes) {
    checkbox.disabled = disabled;
  }
}

/** Saves a view-mode checkbox change and restores its saved state. @param {Event} event - Change event. */
async function handleViewSubtaskChange(event) {
  const checkbox = event.currentTarget;
  const { taskId, subtaskIndex } = checkbox.dataset;
  const group = checkbox.closest("#modalSubtasks");
  const inputs = group?.querySelectorAll(".subtask-item input") || [checkbox];
  setViewSubtaskCheckboxesDisabled(inputs, true);
  try {
    await toggleSubtaskCompletion(taskId, Number(subtaskIndex));
  } finally {
    const task = findTaskById(getAllTasks(), taskId);
    checkbox.checked = Boolean(task?.completedSubtasks?.includes(Number(subtaskIndex)));
    setViewSubtaskCheckboxesDisabled(inputs, false);
  }
}

/** Creates a view-mode checkbox. @param {Object} task - Task. @param {number} index - Subtask index. @returns {HTMLInputElement} Checkbox. */
function createCheckbox(task, index) {
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completedSubtasks.includes(index);
  checkbox.dataset.taskId = task.id;
  checkbox.dataset.subtaskIndex = String(index);
  checkbox.addEventListener("change", handleViewSubtaskChange);
  return checkbox;
}

/** Creates a subtask text element. @param {string} subtask - Text. @returns {HTMLElement} Text element. */
function createSubtaskText(subtask) {
  const element = document.createElement("span");
  element.textContent = subtask;
  element.style.marginLeft = "10px";
  return element;
}

/** Displays an input error. @param {HTMLElement} container - Target container. @param {string} message - Error text. */
function showErrorMessage(container, message) {
  removeError(container);
  const element = document.createElement("span");
  element.className = "error-message";
  element.style.color = "red";
  element.style.fontSize = "14px";
  element.textContent = message;
  container.appendChild(element);
}

/** Removes an input error. @param {HTMLElement} container - Target container. */
function removeError(container) {
  const error = container.querySelector(".error-message");
  if (error) error.remove();
}

/** Validates a required modal field. @param {string} id - Input ID. @param {string} message - Error message. @returns {boolean} Valid field. */
function validateModalField(id, message) {
  const input = document.getElementById(id);
  if (!input) return false;
  const container = input.parentElement;
  if (!input.value.trim()) {
    showErrorMessage(container, message);
    return false;
  }
  removeError(container);
  return true;
}

/** Checks for unfinished individual subtask edits. @returns {boolean} Whether the draft can be saved. */
function validateModalSubtaskEdits() {
  const input = document.querySelector("#modalSubtasks .subtask-edit-input");
  if (!input) return true;
  alert("Please confirm your edited subtask before saving.");
  return false;
}

/** Validates all required task inputs. @returns {boolean} Validation result. */
function validateModalInputs() {
  const title = validateModalField("editTitle", "Bitte fügen Sie einen Titel hinzu");
  const description = validateModalField(
    "editDescription", "Bitte fügen Sie eine Beschreibung hinzu",
  );
  return title && description && validateModalSubtaskEdits();
}