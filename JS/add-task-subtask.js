let addSubtaskBtn = document.getElementById("add-subtask-btn");
let subtaskList = [];

/**
 * Updates the visibility of the subtask buttons.
 * @param {boolean} forceShow - Forces the action buttons to appear.
 * @returns {void}
 */
function toggleButtonVisibility(forceShow) {
  const taskInput = document.getElementById("newSubtask");
  const show = Boolean(forceShow || taskInput.value.trim());

  document.getElementById("confirmButton").style.display = show ? "inline" : "none";
  document.getElementById("cancelButton").style.display = show ? "inline" : "none";
  document.getElementById("linie").style.display = show ? "inline" : "none";
  document.getElementById("plusButton").style.display = show ? "none" : "inline";
}

/**
 * Adds a new subtask and updates the list.
 * @returns {void}
 */
function addSubtask() {
  const taskInput = document.getElementById("newSubtask");
  const taskValue = taskInput.value.trim();
  if (!taskValue) return;
  subtaskList.push(taskValue);
  renderSubtasks();
  taskInput.value = "";
  toggleButtonVisibility();
}

/**
 * Renders all subtasks in the subtask container.
 * @returns {void}
 */
function renderSubtasks() {
  const container = document.getElementById("subtaskLabels");
  container.innerHTML = subtaskList.map(getSubtasksTemplate).join("");
}

/**
 * Activates editing mode for a subtask.
 * @param {number} index - Subtask index.
 * @returns {void}
 */
function editSubtask(index) {
  const editIcon = document.getElementById(`edit-subtask-img-${index}`);
  const deleteIcon = document.getElementById(`delete-subtask-${index}`);
  const imagesContainer = document.getElementById(`images-container-${index}`);
  const confirmIcon = document.getElementById(`confirm-subtask-${index}`);
  editIcon.style.display = "none";
  confirmIcon.style.display = "flex";
  deleteIcon.src = "../Assets/delete.png";
  imagesContainer.style.flexDirection = "row-reverse";
  inputOnFocus(index);
}

/**
 * Focuses the subtask input and applies editing styles.
 * @param {number} index - Subtask index.
 * @returns {void}
 */
function inputOnFocus(index) {
  const input = document.getElementById(`edit-subtask-${index}`);
  const listItem = document.getElementById(`subtask-list-${index}`);
  const label = document.getElementById(`subtask-label-${index}`);
  const length = input.value.length;
  input.focus();
  input.setSelectionRange(length, length);
  input.style.backgroundColor = "white";
  label.style.backgroundColor = "white";
  listItem.style.borderBottom = "1px solid #29abe2";
}

/**
 * Saves an edited subtask.
 * @param {number} index - Subtask index.
 * @returns {void}
 */
function confirmSubtask(index) {
  const input = document.getElementById(`edit-subtask-${index}`);
  const updatedValue = input.value.trim();
  if (!updatedValue) return;
  subtaskList[index] = updatedValue;
  renderSubtasks();
}

/**
 * Clears the subtask input and resets the buttons.
 * @returns {void}
 */
function cancelSubtask() {
  document.getElementById("newSubtask").value = "";
  toggleButtonVisibility();
}

/**
 * Deletes a subtask from the list.
 * @param {number} index - Subtask index.
 * @returns {void}
 */
function deleteSubtask(index) {
  subtaskList.splice(index, 1);
  renderSubtasks();
}

/**
 * Returns the trimmed value of an input field.
 * @param {string} inputId - Input element ID.
 * @returns {string} Trimmed input value.
 */
function getFormInputValue(inputId) {
  return document.getElementById(inputId).value.trim();
}

/**
 * Counts all subtasks and completed subtasks.
 * @param {Array} subtaskList - List of subtasks.
 * @returns {Object} Subtask counts.
 */
function countSubtasks(subtaskList) {
  const totalSubtasks = subtaskList.length;
  const completedSubtasks = subtaskList.filter(isCompletedSubtask).length;
  return { completedSubtasks, totalSubtasks };
}

/**
 * Checks whether a subtask is completed.
 * @param {Object|string} subtask - Subtask entry.
 * @returns {boolean} Completion status.
 */
function isCompletedSubtask(subtask) {
  return Boolean(subtask?.completed);
}