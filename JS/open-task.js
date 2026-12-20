/** Opens task details. @param {string} taskId - Task ID. */
function openTaskDetails(taskId) {
  const task = findTaskById(getAllTasks(), taskId);
  if (!task) return;
  currentTaskId = taskId;
  updateModalContent(task);
  document.getElementById("taskModal").style.display = "block";
  toggleModalLayout(false);
  addSaveAndCancelButtons(false);
}

/** Gets all board tasks. @returns {Array} Tasks. */
function getAllTasks() {
  const tasks = [];
  for (const column of BOARD_COLUMNS) {
    tasks.push(...getTasksFromStorage(column));
  }
  return tasks;
}

/** Updates task details. @param {Object} task - Task. */
function updateModalContent(task) {
  updateModalCategory(task);
  updateModalAiGenerated(task);
  updateModalTitleAndDescription(task);
  updateModalDueDate(task);
  updateModalPriority(task);
  updateModalCreator(task);
  updateModalAssignedUsers(task);
  updateModalSubtasks(task);
}
/** Finds an internal creator. @param {string} email - Email. @param {string} name - Name. @returns {Object|null} Contact. */
function findModalCreatorContact(email, name) {
  for (const contact of loadedContacts) {
    if (contact.email?.toLowerCase() === email.toLowerCase() ||
        contact.name?.toLowerCase() === name.toLowerCase()) {
      return contact;
    }
  }
  return null;
}

/** Extracts creator details. @param {Object} task - Task. @returns {Object} Creator information. */
function getModalCreatorInfo(task) {
  const external = task.creatorType === "external";
  const raw = String(task.creatorName || task.creator || task.creatorEmail || "");
  const email = String(task.creatorEmail || raw.match(/<([^>]+)>/)?.[1] ||
    task.creator || "");
  const contact = external ? null : findModalCreatorContact(email, raw);
  const name = contact?.name || raw.replace(/<[^>]+>/g, "").trim() ||
    email || "Unknown";
  return { external, raw, email, contact, name };
}
/** Renders creator controls. @param {boolean} external - External creator. @returns {string} HTML markup. */
function renderModalCreatorMarkup(external) {
  return `<span class="creator-badge ${external ? "external" : "member"}">
    <img src="../Assets/${external ? "extern.png" : "member.png"}" alt="">
    ${external ? "Extern" : "Member"}
  </span><span class="creator-name"></span>
  <a class="creator-action">
    <img src="../Assets/${external ? "extern-mail.png" : "person-member.png"}" alt="">
    ${external ? "E-mail" : "Profil"}
  </a>`;
}
/** Updates the creator action link. @param {HTMLElement} link - Link. @param {Object} creator - Creator information. */
function setModalCreatorLink(link, creator) {
  const { external, raw, email, contact } = creator;
  if (external && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    link.remove();
    return;
  }
  link.href = external
    ? `mailto:${encodeURIComponent(email)}`
    : `contacts.html?contact=${encodeURIComponent(contact?.email || email || raw)}`;
}
/** Displays the ticket creator safely. @param {Object} task - Task. */
function updateModalCreator(task) {
  const element = document.getElementById("modalCreator");
  const creator = getModalCreatorInfo(task);
  element.innerHTML = renderModalCreatorMarkup(creator.external);
  element.querySelector(".creator-name").textContent = creator.name;
  setModalCreatorLink(element.querySelector(".creator-action"), creator);
}

/** Updates the task category. @param {Object} task - Task. */
function updateModalCategory(task) {
  const element = document.getElementById("modalCategory");
  element.innerText = task.category || "No Category";
  element.className = `category-label ${task.categoryClass || ""}`;
  setCategoryStyle("modalCategory", task.category);
}
/** Displays the AI-generated badge when needed. @param {Object} task - Task. */
function updateModalAiGenerated(task) {
  const element = document.getElementById("modalAiGenerated");
  const generated = task.aiGenerated === true;
  element.innerHTML = generated
    ? '<img src="../Assets/ai.png" alt="AI"> <span>AI-generated ticket</span>'
    : "";
  element.style.display = generated ? "inline-flex" : "none";
}
/** Updates title and description. @param {Object} task - Task. */
function updateModalTitleAndDescription(task) {
  document.getElementById("modalTitle").innerText = task.title;
  document.getElementById("modalDescription").innerText = task.description;
}
/** Displays the due date. @param {Object} task - Task. */
function updateModalDueDate(task) {
  const element = document.getElementById("modalDueDate");
  element.innerText = task.dueDate
    ? formatDate(task.dueDate) : "Kein Fälligkeitsdatum";
}
/** Displays the priority. @param {Object} task - Task. */
function updateModalPriority(task) {
  document.getElementById("modalPriority").innerHTML =
    formatPriority(task.priority);
}
/** Displays assigned users. @param {Object} task - Task. */
function updateModalAssignedUsers(task) {
  document.getElementById("modalAssignedUsers").innerHTML =
    renderAssignedUsers(task.assignedUsers);
}
/** Closes the task modal. */
function closeTaskModal() {
  document.getElementById("taskModal").style.display = "none";
}

/** Gets tasks excluding one ID. @param {string} column - Column ID. @param {string} taskId - Excluded ID. @returns {Array} Remaining tasks. */
function getTasksWithoutId(column, taskId) {
  const tasks = [];
  for (const task of getTasksFromStorage(column)) {
    if (task.id !== taskId) tasks.push(task);
  }
  return tasks;
}

/** Deletes a ticket from Firebase and local storage. */
async function deleteTask() {
  const taskId = currentTaskId;
  const column = findTaskColumn(taskId);
  if (!column) return;
  try {
    await removeBoardTask(taskId);
    saveTasksToStorage(column, getTasksWithoutId(column, taskId));
    loadTasks(column);
    if (currentTaskId === taskId) closeTaskModal();
  } catch (error) {
    alert("Delete failed: " + error.message);
  }
}

/** Updates responsive board buttons. */
function addButton() {
  const header = document.getElementById("sectionBoard");
  const plus = document.getElementById("sectionBoardPlus");
  if (!header || !plus) return;
  header.classList.toggle("hidden", window.innerWidth >= 1355);
  plus.classList.toggle("hidden", window.innerWidth < 1355);
}

window.addEventListener("resize", addButton);
window.addEventListener("DOMContentLoaded", addButton);

/** Starts dragging a task. @param {DragEvent} event - Drag event. */
function drag(event) {
  draggedTaskId = event.currentTarget.id;
  event.dataTransfer.effectAllowed = "move";
}
/** Highlights a valid drop area. @param {DragEvent} event - Drag event. */
function allowDrop(event) {
  event.preventDefault();
  const container = getClosestTaskContainer(event.target);
  removeHighlight();
  if (container) container.classList.add("highlight-drop");
}
/** Clears all drop area highlights. */
function removeHighlight() {
  for (const container of document.querySelectorAll(".task-container.highlight-drop")) {
    container.classList.remove("highlight-drop");
  }
}

/** Handles a dropped ticket. @param {DragEvent} event - Drop event. */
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

/** Saves and refreshes a dropped ticket. @param {HTMLElement} target - Target. @param {HTMLElement} element - Task card. @param {HTMLElement} source - Source. */
async function processDrop(target, element, source) {
  const moved = await updateLocalStorage(source, target, element.id);
  if (moved) refreshUI(source, target);
}

/** Gets a drop container, including empty columns. @param {HTMLElement} element - Target. @returns {HTMLElement|null} Container. */
function getClosestTaskContainer(element) {
  return element.closest(".task-container") ||
    element.closest(".column")?.querySelector(".task-container") || null;
}
/** Finds the source container. @param {HTMLElement} draggedTaskElement - Task card. @returns {HTMLElement|null} Container. */
function getSourceTaskContainer(draggedTaskElement) {
  return draggedTaskElement.closest(".task-container");
}
/** Moves a task card in the DOM. @param {HTMLElement} draggedTaskElement - Task card. @param {HTMLElement} targetTaskContainer - Target. */
function moveTaskInDOM(draggedTaskElement, targetTaskContainer) {
  targetTaskContainer.appendChild(draggedTaskElement);
}

/** Persists a dropped ticket. @param {HTMLElement} source - Source. @param {HTMLElement} target - Target. @param {string} taskId - Task ID. @returns {Promise<boolean>} Success. */
async function updateLocalStorage(source, target, taskId) {
  const from = source.closest(".column").id;
  const to = target.closest(".column").id;
  const task = findTaskById(getAllTasks(), taskId);
  return task ? await moveTaskBetweenColumns(taskId, task, from, to) : false;
}
/** Refreshes columns after a drop. @param {HTMLElement} sourceTaskContainer - Source. @param {HTMLElement} targetTaskContainer - Target. */
function refreshUI(sourceTaskContainer, targetTaskContainer) {
  const source = sourceTaskContainer.closest(".column").id;
  const target = targetTaskContainer.closest(".column").id;
  refreshUII(source, target);
}

/** Removes drop highlights after dragging. */
function endBoardDrag() {
  draggedTaskId = null;
  removeHighlight();
}
/** Registers drop area listeners after the DOM is ready. */
function initializeBoardDropAreas() {
  for (const container of document.querySelectorAll(".task-container")) {
    container.addEventListener("dragleave", removeHighlight);
  }
}

document.addEventListener("DOMContentLoaded", initializeBoardDropAreas);
document.addEventListener("dragend", endBoardDrag);

/** Calculates the next column index. @param {number} index - Current index. @param {string} direction - Direction. @param {number} count - Column count. @returns {number|null} Target index. */
function calculateTargetColumnIndex(index, direction, count) {
  const offsets = { left: -1, previous: -1, right: 1, next: 1 };
  const next = index + offsets[direction];
  return index >= 0 && next >= 0 && next < count ? next : null;
}

/** Moves a ticket using its move menu. @param {string} taskId - Task ID. @param {string} direction - Direction. @param {Event} event - Click event. */
async function moveTask(taskId, direction, event) {
  event?.stopPropagation();
  const task = findTaskById(getAllTasks(), taskId);
  const index = findCurrentColumnIndex(BOARD_COLUMNS, taskId);
  const next = calculateTargetColumnIndex(index, direction, BOARD_COLUMNS.length);
  if (!task || index < 0 || next === null) return;
  const from = BOARD_COLUMNS[index];
  const to = BOARD_COLUMNS[next];
  if (await moveTaskBetweenColumns(taskId, task, from, to)) refreshUII(from, to);
}
/** Finds the current column index. @param {Array} columns - Column IDs. @param {string} taskId - Task ID. @returns {number} Column index or -1. */
function findCurrentColumnIndex(columns, taskId) {
  for (let i = 0; i < columns.length; i++) {
    if (findTaskById(getTasksFromStorage(columns[i]), taskId)) return i;
  }
  return -1;
}

/** Persists a status change. @param {string} taskId - Task ID. @param {Object} task - Task. @param {string} from - Source. @param {string} to - Target. @returns {Promise<boolean>} Success. */
async function moveTaskBetweenColumns(taskId, task, from, to) {
  try {
    await patchBoardTask(taskId, { status: to });
    saveTasksToStorage(from, getTasksWithoutId(from, taskId));
    const target = getTasksWithoutId(to, taskId);
    saveTasksToStorage(to, [...target, { ...task, status: to }]);
    return true;
  } catch (error) {
    alert("Move failed: " + error.message);
    return false;
  }
}
/** Refreshes two board columns. @param {string} currentColumn - Source. @param {string} targetColumn - Target. */
function refreshUII(currentColumn, targetColumn) {
  loadTasks(currentColumn);
  loadTasks(targetColumn);
}

/** Sends a status notification to n8n. @param {Object} task - Task. @param {string} status - Status. */
function notifyCreatorStatusChange(task, status) {
  if (!task || !task.creator) return;
  const data = new URLSearchParams({
    creator: task.creator, title: task.title || "Ticket", status,
  });
  fetch("http://localhost:5678/webhook/join-status-change", {
    method: "POST", mode: "no-cors", body: data,
  });
}