let selectedPriority = "medium";

const EDIT_TASK_PRIORITY_STYLES = {
  urgent: {
    color: "#FF3B30",
    icons: [
      "../Assets/prio_arrow_white.png",
      "../Assets/prio_medium_Basis.png",
      "../Assets/prio_low.png",
    ],
  },
  medium: {
    color: "#FFA800",
    icons: [
      "../Assets/prio_urgent.png",
      "../Assets/prio_medium.png",
      "../Assets/prio_low.png",
    ],
  },
  low: {
    color: "#4CD964",
    icons: [
      "../Assets/prio_urgent.png",
      "../Assets/prio_medium_Basis.png",
      "../Assets/prio_arrowDown_white.png",
    ],
  },
};

/** Enables task editing mode. */
function editTaskDetails() {
  const task = getCurrentTask();
  if (!task) return;
  document.getElementById("modalCategory").classList.add("hidden");
  enableTitleEdit();
  enableDescriptionEdit();
  enableDueDateEdit();
  enablePriorityEdit();
  enableTaskAssignmentEdit(task);
  enableSubtaskEdit();
  addSaveAndCancelButtons(true);
  toggleModalLayout(true);
}

/** Enables editing assigned users. @param {Object} task - Current task. */
function enableTaskAssignmentEdit(task) {
  selectedUsers = Array.isArray(task.assignedUsers) ? [...task.assignedUsers] : [];
  enableUserEdit();
  addedUsers();
}

/** Enables title editing. */
function enableTitleEdit() {
  const element = document.getElementById("modalTitle");
  element.innerHTML = generateTitleEditHTML(element.innerText);
}

/** Enables description editing. */
function enableDescriptionEdit() {
  const element = document.getElementById("modalDescription");
  element.innerHTML = generateDescriptionEditHTML(element.innerText);
}

/** Enables due date editing. */
function enableDueDateEdit() {
  const element = document.getElementById("modalDueDate");
  element.innerHTML = generateDueDateEditHTML(element.innerText);
}

/** Converts a displayed date to an input value. @param {string} dateText - Displayed date. @returns {string} Input date. */
function formatDateForInput(dateText) {
  const parts = dateText.split("/");
  return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : "";
}

/** Enables priority editing. */
function enablePriorityEdit() {
  const element = document.getElementById("modalPriority");
  const priority = normalizeEditPriority(element.innerText.trim().toLowerCase());
  element.innerHTML = generatePriorityButtons(priority);
  changeColorPrioBtn(priority);
}

/** Validates a priority value. @param {string} priority - Priority level. @returns {string} Valid priority. */
function normalizeEditPriority(priority) {
  return ["urgent", "medium", "low"].includes(priority) ? priority : "medium";
}

/** Applies priority button styles. @param {string} priority - Priority level. */
function setPriorityStyles(priority) {
  const validPriority = normalizeEditPriority(priority);
  const style = EDIT_TASK_PRIORITY_STYLES[validPriority];
  setButtonStyles(validPriority, style.color);
  setImageSources(style.icons);
}

/** Updates the selected priority. @param {string} priority - Priority level. */
function changeColorPrioBtn(priority) {
  resetButtonStyles();
  selectedPriority = normalizeEditPriority(priority);
  setPriorityStyles(selectedPriority);
}

/** Resets all priority buttons. */
function resetButtonStyles() {
  for (const id of ["btn-urgent", "btn-medium", "btn-low"]) {
    const button = document.getElementById(id);
    if (!button) continue;
    button.style.backgroundColor = "#ffffff";
    button.classList.remove("active");
  }
}

/** Styles a priority button. @param {string} priority - Priority. @param {string} bgColor - Background color. */
function setButtonStyles(priority, bgColor) {
  const button = document.getElementById(`btn-${priority}`);
  if (!button) return;
  button.style.backgroundColor = bgColor;
  button.classList.add("active");
}

/** Updates priority icons. @param {Array<string>} imgSources - Icon paths. */
function setImageSources(imgSources) {
  const ids = ["urgent-img", "medium-img", "low-img"];
  for (let i = 0; i < ids.length; i++) {
    const image = document.getElementById(ids[i]);
    if (image) image.src = imgSources[i];
  }
}

/** Saves priority to the local task. */
function savePriority() {
  const task = getCurrentTask();
  if (!task) return;
  task.priority = selectedPriority;
  updateTaskInLocalStorage(task);
}

/** Initializes user editing after the DOM loads. */
function initializeTaskEditor() {
  if (document.getElementById("modalAssignedUsers")) enableUserEdit();
}

document.addEventListener("DOMContentLoaded", initializeTaskEditor);

/** Sets an element's display style. @param {string} id - Element ID. @param {string} display - Display value. */
function setEditSubtaskDisplay(id, display) {
  const element = document.getElementById(id);
  if (element) element.style.display = display;
}

/** Sets subtask action visibility. @param {boolean} expanded - Expanded state. */
function setEditSubtaskButtons(expanded) {
  const display = expanded ? "inline" : "none";
  setEditSubtaskDisplay("linie", display);
  setEditSubtaskDisplay("confirmButton", display);
  setEditSubtaskDisplay("cancelTask", display);
  setEditSubtaskDisplay("plusButton", expanded ? "none" : "inline");
}

/** Resets subtask action visibility. */
function resetButtonVisibility() {
  setEditSubtaskButtons(false);
}

/** Toggles subtask action visibility. @param {boolean} forceShow - Force expanded state. */
function toggleButtonVisibility(forceShow) {
  const input = document.getElementById("newSubtask");
  if (forceShow || input?.value.trim()) {
    setEditSubtaskButtons(true);
  } else {
    resetButtonVisibility();
  }
}

/** Updates the modal footer. @param {boolean} isEditMode - Edit mode state. */
function addSaveAndCancelButtons(isEditMode) {
  const footer = document.querySelector(".modal-footer");
  if (!footer) {
    console.error('Element ".modal-footer" not found.');
    return;
  }
  footer.innerHTML = isEditMode
    ? createSaveButtonHTML()
    : createEditAndDeleteButtonsHTML();
}

/** Saves task changes while retaining creator and status data. */
async function saveTaskChanges() {
  if (!validateModalInputs()) return;
  const original = getCurrentTask();
  if (!original) return;
  const updated = gatherUpdatedTaskDetails();
  try {
    await patchBoardTask(updated.id, updated);
    updateTaskInLocalStorage({ ...original, ...updated });
    refreshBoard();
    if (currentTaskId === updated.id) closeTaskModal();
  } catch (error) {
    alert("Task could not be saved: " + error.message);
  }
}

/** Refreshes every board column. */
function refreshBoard() {
  BOARD_COLUMNS.forEach(loadTasks);
}

/** Collects edited task fields. @returns {Object} Updated task data. */
function gatherUpdatedTaskDetails() {
  return {
    id: getCurrentTaskId(),
    title: getUpdatedTitle(),
    description: getUpdatedDescription(),
    dueDate: getUpdatedDueDate(),
    assignedUsers: getUpdatedUsers(),
    priority: getUpdatedPriority(),
    subtasks: getUpdatedSubtasks(),
    completedSubtasks: getCompletedSubtasksCount(),
  };
}

/** Gets the current task ID. @returns {string|null} Task ID. */
function getCurrentTaskId() {
  return currentTaskId;
}

/** Gets the updated title. @returns {string} Title. */
function getUpdatedTitle() {
  return getInputValueById("editTitle");
}

/** Gets the updated description. @returns {string} Description. */
function getUpdatedDescription() {
  return getInputValueById("editDescription");
}

/** Gets the updated due date. @returns {string} Due date. */
function getUpdatedDueDate() {
  return getInputValueById("editDueDate");
}

/** Gets the selected users. @returns {Array} Assigned users. */
function getUpdatedUsers() {
  return gatherSelectedUsers();
}

/** Gets the selected priority. @returns {string} Priority. */
function getUpdatedPriority() {
  return normalizeEditPriority(selectedPriority);
}

/** Gets the updated subtasks. @returns {Array} Subtasks. */
function getUpdatedSubtasks() {
  return gatherSubtasks();
}

/** Gets completed subtask indices. @returns {Array<number>} Completed indices. */
function getCompletedSubtasksCount() {
  return countCompletedSubtasks(getUpdatedSubtasks());
}

/** Reads an input value. @param {string} elementId - Element ID. @returns {string} Input value. */
function getInputValueById(elementId) {
  const input = document.getElementById(elementId);
  if (!input) {
    console.error(`Element with ID "${elementId}" not found.`);
    return "";
  }
  return input.value;
}

/** Copies the current subtask list. @returns {Array} Subtasks. */
function gatherSubtasks() {
  return [...subtaskList];
}

/** Finds completed subtasks. @param {Array} subtasks - Subtasks. @returns {Array<number>} Completed indices. */
function countCompletedSubtasks(subtasks) {
  const completed = [];
  for (let index = 0; index < subtasks.length; index++) {
    const checkbox = document.getElementById(`subtask-checkbox-${index}`);
    if (checkbox?.checked) completed.push(index);
  }
  return completed;
}