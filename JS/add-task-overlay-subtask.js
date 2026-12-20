let subtaskListOverlay = [];

/** Sets an overlay element's display style. @param {string} id - Element ID. @param {string} display - Display value. */
function setOverlaySubtaskDisplay(id, display) {
  const element = document.getElementById(id);
  if (element) element.style.display = display;
}

/** Updates new subtask action buttons. @param {boolean} expanded - Expanded state. */
function setOverlaySubtaskButtons(expanded) {
  const display = expanded ? "inline" : "none";
  setOverlaySubtaskDisplay("confirmButton-overlay", display);
  setOverlaySubtaskDisplay("cancelButton-overlay", display);
  setOverlaySubtaskDisplay("linie-overlay", display);
  setOverlaySubtaskDisplay("confirm-subtask-btn-overlay", expanded ? "none" : "inline");
}

/** Toggles subtask action visibility. @param {boolean} forceShow - Force expanded state. */
function toggleButtonVisibilityOverlay(forceShow = false) {
  const input = document.getElementById("newSubtaskOverlay");
  const expanded = Boolean(forceShow || input?.value.trim());
  setOverlaySubtaskButtons(expanded);
}

/** Adds a new subtask to the overlay. */
function addSubtask() {
  const input = document.getElementById("newSubtaskOverlay");
  const text = input?.value.trim();
  if (!text) return;
  subtaskListOverlay.push(text);
  renderSubtasksOverlay();
  input.value = "";
  toggleButtonVisibilityOverlay();
}

/** Clears the new subtask input. */
function cancelSubtaskOverlay() {
  const input = document.getElementById("newSubtaskOverlay");
  if (input) input.value = "";
  toggleButtonVisibilityOverlay();
}

/** Renders the overlay subtask list. */
function renderSubtasksOverlay() {
  const container = document.getElementById("subtaskLabels");
  if (!container) return;
  container.innerHTML = "";
  for (let index = 0; index < subtaskListOverlay.length; index++) {
    const markup = getSubtasksTemplateOverlay(subtaskListOverlay[index], index);
    container.insertAdjacentHTML("beforeend", markup);
  }
}

/** Checks if a subtask index exists. @param {number} index - Subtask index. @returns {boolean} Valid index. */
function isValidOverlaySubtaskIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < subtaskListOverlay.length;
}

/** Gets a subtask's editing elements. @param {number} index - Subtask index. @returns {Object} Editing elements. */
function getOverlaySubtaskElements(index) {
  const label = document.getElementById(`subtask-label-${index}`);
  return {
    label,
    input: document.getElementById(`edit-subtask-${index}`),
    list: document.getElementById(`subtask-list-${index}`),
    edit: document.getElementById(`edit-subtask-img-${index}`),
    confirm: document.getElementById(`confirm-subtask-${index}`),
    images: document.getElementById(`images-container-${index}`),
    deleteIcon: label?.querySelector(".delete-btn img"),
  };
}

/** Activates editing controls for a subtask. @param {number} index - Subtask index. */
function editSubtaskOverlay(index) {
  if (!isValidOverlaySubtaskIndex(index)) return;
  const elements = getOverlaySubtaskElements(index);
  if (!elements.edit || !elements.confirm || !elements.images) return;
  elements.edit.style.display = "none";
  elements.confirm.style.display = "flex";
  elements.images.style.flexDirection = "row-reverse";
  if (elements.deleteIcon) elements.deleteIcon.src = "../Assets/delete.png";
  inputOnFocus(index);
}

/** Focuses a subtask input and applies edit styles. @param {number} index - Subtask index. */
function inputOnFocus(index) {
  const { input, list, label } = getOverlaySubtaskElements(index);
  if (!input || !list || !label) return;
  if (document.activeElement !== input) input.focus();
  const length = input.value.length;
  input.setSelectionRange(length, length);
  input.style.backgroundColor = "white";
  label.style.backgroundColor = "white";
  list.style.borderBottom = "1px solid #29abe2";
}

/** Confirms an edited subtask. @param {number} index - Subtask index. */
function confirmSubtask(index) {
  if (!isValidOverlaySubtaskIndex(index)) return;
  const input = document.getElementById(`edit-subtask-${index}`);
  const text = input?.value.trim();
  if (!text) return;
  subtaskListOverlay[index] = text;
  renderSubtasksOverlay();
}

/** Deletes a subtask from the draft. @param {number} index - Subtask index. */
function deleteSubtask(index) {
  if (!isValidOverlaySubtaskIndex(index)) return;
  subtaskListOverlay.splice(index, 1);
  renderSubtasksOverlay();
}

/** Gets the trimmed value of an input. @param {string} inputId - Input ID. @returns {string} Input value. */
function getFormInputValue(inputId) {
  const input = document.getElementById(inputId);
  return input?.value.trim() || "";
}

/** Counts total and completed subtasks. @param {Array} subtaskListOverlay - Subtasks. @returns {Object} Subtask counts. */
function countSubtasks(subtaskListOverlay) {
  const totalSubtasks = subtaskListOverlay.length;
  let completedSubtasks = 0;
  for (const subtask of subtaskListOverlay) {
    if (subtask?.completed) completedSubtasks++;
  }
  return { completedSubtasks, totalSubtasks };
}