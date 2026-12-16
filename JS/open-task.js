/** Opens task details in a modal. @param {string} taskId - Task ID. */
function openTaskDetails(taskId) { const tasks = getAllTasks();
const task = findTaskById(tasks, taskId);
if (task) { currentTaskId = taskId;
updateModalContent(task);
document.getElementById("taskModal").style.display = "block";
toggleModalLayout(false);
addSaveAndCancelButtons(false);
} }

/** Retrieves all tasks from local storage. @returns {Array} - List of tasks. */
function getAllTasks() { return [ ...JSON.parse(localStorage.getItem("triage") || "[]"), ...JSON.parse(localStorage.getItem("todo") || "[]"), ...JSON.parse(localStorage.getItem("in-progress") || "[]"), ...JSON.parse(localStorage.getItem("await-feedback") || "[]"), ...JSON.parse(localStorage.getItem("done") || "[]"), ];
}

/** Finds a task by ID. @param {string} taskId - Task ID. @returns {Object|null} - Found task or null. */
function findTaskById(tasks, taskId) { return tasks.find((task) => task.id === taskId);
}

/** Updates modal content with task details. @param {Object} task - Task object. */
function updateModalContent(task) { updateModalCategory(task);
updateModalAiGenerated(task);
updateModalTitleAndDescription(task);
updateModalDueDate(task);
updateModalPriority(task);
updateModalCreator(task);
updateModalAssignedUsers(task);
updateModalSubtasks(task);
}

/** Displays the internal or external ticket creator safely. */
function updateModalCreator(task) {
  const element = document.getElementById("modalCreator");
  const external = task.creatorType === "external";
  const raw = String(task.creatorName || task.creator || task.creatorEmail || "");
  const email = String(task.creatorEmail || raw.match(/<([^>]+)>/)?.[1] || task.creator || "");
  const contact = external ? null : loadedContacts.find(c => c.email?.toLowerCase() === email.toLowerCase() || c.name?.toLowerCase() === raw.toLowerCase());
  const name = contact?.name || raw.replace(/<[^>]+>/g, "").trim() || email || "Unknown";
  element.innerHTML = `<span class="creator-badge ${external ? "external" : "member"}"><img src="../Assets/${external ? "extern.png" : "member.png"}" alt=""> ${external ? "Extern" : "Member"}</span><span class="creator-name"></span><a class="creator-action"><img src="../Assets/${external ? "extern-mail.png" : "person-member.png"}" alt=""> ${external ? "E-mail" : "Profil"}</a>`;
  element.querySelector(".creator-name").textContent = name;
  const link = element.querySelector(".creator-action");
  if (external && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) link.remove();
  else link.href = external ? `mailto:${encodeURIComponent(email)}` : `contacts.html?contact=${encodeURIComponent(contact?.email || email || raw)}`;
}

/** Updates the category in the modal. @param {Object} task - Task object. */
function updateModalCategory(task) { const modalCategory = document.getElementById("modalCategory");
modalCategory.innerText = task.category || "No Category";
modalCategory.className = `category-label ${task.categoryClass || ""}`;
setCategoryStyle("modalCategory", task.category);
}

/** Dokumentiert die Funktion updateModalAiGenerated. */
function updateModalAiGenerated(task) { const aiElement = document.getElementById("modalAiGenerated");
if (task.aiGenerated === true) { aiElement.innerHTML = ` <img src="../Assets/ai.png" alt="AI"> <span>AI-generated ticket</span> `;
aiElement.style.display = "inline-flex";
} else { aiElement.innerHTML = "";
aiElement.style.display = "none";
} }

/** Updates title and description in the modal. @param {Object} task - Task object. */
function updateModalTitleAndDescription(task) { document.getElementById("modalTitle").innerText = task.title;
document.getElementById("modalDescription").innerText = task.description;
}

/** Updates the due date in the modal. @param {Object} task - Task object. */
function updateModalDueDate(task) { const dueDateElement = document.getElementById("modalDueDate");
dueDateElement.innerText = task.dueDate ? formatDate(task.dueDate) : "Kein Fälligkeitsdatum";
}

/** Updates priority in the modal. @param {Object} task - Task object. */
function updateModalPriority(task) { document.getElementById("modalPriority").innerHTML = formatPriority( task.priority, );
}

/** Updates assigned users in the modal. @param {Object} task - Task object. */
function updateModalAssignedUsers(task) { document.getElementById("modalAssignedUsers").innerHTML = renderAssignedUsers( task.assignedUsers, );
}

/** Closes the task modal. */
function closeTaskModal() { document.getElementById("taskModal").style.display = "none";
}

/** Deletes a ticket from Firebase and the local board. */
async function deleteTask() {
  const column = BOARD_COLUMNS.find(c =>
    getTasksFromStorage(c).some(t => t.id === currentTaskId));
  if (!column) return;
  try {
    await removeBoardTask(currentTaskId);
    const tasks = getTasksFromStorage(column);
    saveTasksToStorage(column, tasks.filter(t => t.id !== currentTaskId));
    loadTasks(column);
    closeTaskModal();
  } catch (error) {
    alert("Delete failed: " + error.message);
  }
}

/** Handles responsive button display. */
function addButton() { const headerBoard = document.getElementById("sectionBoard");
const headerBoardPlus = document.getElementById("sectionBoardPlus");
if (window.innerWidth < 1355) { headerBoard.classList.remove("hidden");
headerBoardPlus.classList.add("hidden");
} else { headerBoard.classList.add("hidden");
headerBoardPlus.classList.remove("hidden");
} }

window.addEventListener("resize", addButton);
window.addEventListener("DOMContentLoaded", addButton);

/** Enables dragging for tasks. @param {Event} event - Drag event. */
function drag(event) { draggedTaskId = event.target.id;
event.dataTransfer.effectAllowed = "move";
}

/** Allows dropping tasks into columns. @param {Event} event - Drop event. */
function allowDrop(event) { event.preventDefault();
const taskContainer = event.target.closest(".task-container");
if (taskContainer) { document .querySelectorAll(".task-container.highlight-drop") .forEach((container) => { container.classList.remove("highlight-drop");
});
taskContainer.classList.add("highlight-drop");
} }

/** Removes highlight effect from drop areas. */
function removeHighlight() { document .querySelectorAll(".task-container.highlight-drop") .forEach((container) => { container.classList.remove("highlight-drop");
});
}

/** Handles dropping a ticket into another board column. */
async function handleDrop(event) {
  event.preventDefault();
  const target = getClosestTaskContainer(event.target);
  removeHighlight();
  if (!target || !draggedTaskId) return;
  const element = document.getElementById(draggedTaskId);
  if (!element) return;
  const source = getSourceTaskContainer(element);
  if (source && target !== source) {
    await processDrop(target, element, source);
  }
}

/** Refreshes the board after saving the dropped ticket. */
async function processDrop(target, element, source) {
  await updateLocalStorage(source, target, element.id);
  refreshUI(source, target);
}

/** Gets the closest task container element. @param {HTMLElement} element - Target element. @returns {HTMLElement|null} - Closest task container. */
function getClosestTaskContainer(element) { return element.closest(".task-container");
}

/** Finds the source task container for a dragged task. @param {HTMLElement} draggedTaskElement - Dragged task. @returns {HTMLElement|null} - Source container. */
function getSourceTaskContainer(draggedTaskElement) { return draggedTaskElement.closest(".task-container");
}

/** Moves a task in the DOM. @param {HTMLElement} draggedTaskElement - Dragged task. @param {HTMLElement} targetTaskContainer - New container. */
function moveTaskInDOM(draggedTaskElement, targetTaskContainer) { targetTaskContainer.appendChild(draggedTaskElement);
}

/**
 * Persists the dropped ticket and updates local storage.
 */
async function updateLocalStorage(source, target, taskId) {
  const from = source.closest(".column").id;
  const to = target.closest(".column").id;
  const task = findTaskById(getAllTasks(), taskId);
  if (task) await moveTaskBetweenColumns(taskId, task, from, to);
}

/** Refreshes UI after task movement. @param {HTMLElement} sourceTaskContainer - Original container. @param {HTMLElement} targetTaskContainer - New container. */
function refreshUI(sourceTaskContainer, targetTaskContainer) { const sourceColumnId = sourceTaskContainer.closest(".column").id;
const targetColumnId = targetTaskContainer.closest(".column").id;
loadTasks(sourceColumnId);
loadTasks(targetColumnId);
}

document.querySelectorAll(".task-container").forEach((taskContainer) => { taskContainer.addEventListener("dragleave", removeHighlight);
});

/** Calculates a valid target column for ticket movement. */
function calculateTargetColumnIndex(index, direction, count) {
  const offsets = { left: -1, previous: -1, right: 1, next: 1 };
  const next = index + offsets[direction];
  return index >= 0 && next >= 0 && next < count ? next : null;
}

/** Moves a ticket using the board's mobile menu. */
async function moveTask(taskId, direction, event) {
  event?.stopPropagation();
  const task = findTaskById(getAllTasks(), taskId);
  const index = findCurrentColumnIndex(BOARD_COLUMNS, taskId);
  const next = calculateTargetColumnIndex(index, direction, BOARD_COLUMNS.length);
  if (!task || index < 0 || next === null) return;
  await moveTaskBetweenColumns(taskId, task, BOARD_COLUMNS[index], BOARD_COLUMNS[next]);
  refreshUII(BOARD_COLUMNS[index], BOARD_COLUMNS[next]);
}

/** Finds the current column index of a task. @param {Array} columns - List of column IDs. @param {string} taskId - Task ID. @returns {number} - Column index. */
function findCurrentColumnIndex(columns, taskId) { return columns.findIndex((column) => { const columnTasks = JSON.parse(localStorage.getItem(column)) || [];
return columnTasks.some((t) => t.id === taskId);
});
}

/** Persists a ticket status change and updates local storage. */
async function moveTaskBetweenColumns(taskId, task, from, to) {
  try {
    await patchBoardTask(taskId, { status: to });
    const source = getTasksFromStorage(from).filter(t => t.id !== taskId);
    const target = getTasksFromStorage(to).filter(t => t.id !== taskId);
    saveTasksToStorage(from, source);
    saveTasksToStorage(to, [...target, { ...task, status: to }]);
  } catch (error) {
    alert("Move failed: " + error.message);
  }
}

/** Dokumentiert die Funktion refreshUII. */
function refreshUII(currentColumn, targetColumn) { loadTasks(currentColumn);
loadTasks(targetColumn);
}

/** Notifies the ticket creator about a status change via n8n. @param {Object} task - Moved task. @param {string} status - New column/status. */
function notifyCreatorStatusChange(task, status) { if (!task || !task.creator) return;
const data = new URLSearchParams({ creator: task.creator, title: task.title || "Ticket", status: status, });
fetch("http://localhost:5678/webhook/join-status-change", { method: "POST", mode: "no-cors", body: data, });
}
