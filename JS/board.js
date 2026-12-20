let selectedUsers = [];
let searchText = "";
let currentTaskId = null;
let draggedTaskId = null;

/** Loads tasks for a board column. @param {string} columnId - Column ID. */
function loadTasks(columnId) {
  const container = document.getElementById(`${columnId}-tasks`);
  if (!container) return;
  container.innerHTML = "";
  for (const task of getTasksFromStorage(columnId)) {
    container.insertAdjacentHTML("beforeend", renderTask(task));
    showSubtaskProgress(task);
  }
  updateTaskVisibilityById(columnId);
}

/** Closes all move menus except the specified menu. @param {HTMLElement|null} menu - Menu to keep open. */
function closeBoardMoveMenus(menu = null) {
  for (const item of document.querySelectorAll(".move-task-menu")) {
    if (item !== menu) item.classList.remove("show");
  }
}

/** Toggles a task's move menu. @param {string} taskId - Task ID. @param {Event} event - Click event. */
function toggleMoveMenu(taskId, event) {
  event.stopPropagation();
  const area = event.currentTarget.closest(".move-task-area");
  const menu = area?.querySelector(".move-task-menu");
  if (!menu) return;
  closeBoardMoveMenus(menu);
  menu.classList.toggle("show");
}

/** Closes move menus on outside clicks. @param {Event} event - Click event. */
function closeMoveMenuOnOutsideClick(event) {
  if (!event.target.closest(".move-task-area")) {
    closeBoardMoveMenus();
  }
}

document.addEventListener("click", closeMoveMenuOnOutsideClick);

/** Gets priority text from a task card. @param {HTMLElement} taskElement - Task card. @returns {string} Priority text. */
function getPriorityText(taskElement) {
  const icon = taskElement.querySelector(".user-container p img");
  const text = taskElement.querySelector(".user-container p");
  return icon ? icon.alt.replace(" Priority", "") : text?.innerText.trim() || "";
}

/** Gets a priority icon path. @param {string} priorityText - Priority level. @returns {string} Icon path. */
function getPriorityIcon(priorityText) {
  switch (priorityText.toLowerCase()) {
    case "low":
      return "../Assets/prio_low.png";
    case "urgent":
      return "../Assets/prio_urgent.png";
    case "medium":
    default:
      return "../Assets/prio_medium_orang.png";
  }
}

/** Reads assigned users from a task card. @param {HTMLElement} taskElement - Task card. @returns {Array} Assigned users. */
function getAssignedUsers(taskElement) {
  const users = [];
  for (const user of taskElement.querySelectorAll(".user-avatar")) {
    users.push({
      name: user.innerText.trim(),
      color: user.style.backgroundColor,
    });
  }
  return users;
}

/** Creates a task object from a card. @param {HTMLElement} taskElement - Task card. @param {string} taskId - Task ID. @returns {Object} Task data. */
function createTaskObject(taskElement, taskId) {
  const priorityText = getPriorityText(taskElement);
  return {
    id: taskId,
    title: taskElement.querySelector("h4").innerText,
    description: taskElement.querySelector("p").innerText,
    priority: priorityText,
    priorityIcon: getPriorityIcon(priorityText),
    category: taskElement.querySelector(".category-label").innerText.trim(),
    assignedUsers: getAssignedUsers(taskElement),
    subtasks: taskElement.subtasks || [],
    completedSubtasks: taskElement.completedSubtasks || [],
  };
}

/** Saves a new task locally. @param {string} columnId - Column ID. @param {HTMLElement} taskElement - Task card. @param {string} taskId - Task ID. */
function saveTaskToLocalStorage(columnId, taskElement, taskId) {
  const tasks = getTasksFromStorage(columnId);
  if (findTaskById(tasks, taskId)) return;
  tasks.push(createTaskObject(taskElement, taskId));
  saveTasksToStorage(columnId, tasks);
}

/** Updates the empty-column message. @param {string} columnId - Column ID. */
function updateTaskVisibilityById(columnId) {
  const container = document.getElementById(`${columnId}-tasks`);
  const taskList = document.querySelector(`#${columnId} .task-list`);
  if (!container || !taskList) return;
  const visibleTasks = container.querySelectorAll(
    '.user-card:not([style*="display: none"])',
  );
  taskList.style.display = visibleTasks.length === 0 ? "block" : "none";
}

/** Filters task cards by title. @param {string} searchText - Search text. */
function filterTasksBySearch(searchText) {
  for (const task of document.querySelectorAll(".user-card")) {
    const title = task.querySelector("h4")?.textContent.toLowerCase() || "";
    const visible = searchText.length < 3 || title.includes(searchText);
    task.style.display = visible ? "block" : "none";
  }
}

/** Reads a visible search input and updates the board. @param {string} selector - Input selector. */
function searchBoardInput(selector) {
  const input = document.querySelector(selector);
  const searchText = input && input.offsetParent !== null
    ? input.value.trim().toLowerCase()
    : "";
  filterTasksBySearch(searchText);
  BOARD_COLUMNS.forEach(updateTaskVisibilityById);
}

/** Searches tasks using the desktop search input. */
function searchFromSearchTaskInput() {
  searchBoardInput("#searchTask");
}

/** Searches tasks using the general search input. */
function searchFromSearchInput() {
  searchBoardInput("#search");
}

/** Fetches stored tasks and renders every board column. @returns {Promise<void>} */
async function initializeBoardTasks() {
  await fetchAndStoreTasks();
  BOARD_COLUMNS.forEach(loadTasks);
}

window.addEventListener("load", initializeBoardTasks);

/** Formats a date as DD/MM/YYYY. @param {string} dateString - Date string. @returns {string} Formatted date. */
function formatDate(dateString) {
  if (!dateString) return "Datum nicht verfügbar";
  const [year, month, day] = dateString.split("-");
  if (!year || !month || !day) {
    console.warn("Ungültiges Datumsformat:", dateString);
    return "Ungültiges Datum";
  }
  return `${day}/${month}/${year}`;
}

/** Renders a priority label and icon. @param {string} priorityText - Priority level. @returns {string} HTML markup. */
function formatPriority(priorityText) {
  const priorityIcon = getPriorityIcon(priorityText);
  const text = escapeBoardText(priorityText);
  return `<span class="priority-text">${text}</span>
    <img src="${priorityIcon}" alt="${text} Priority Icon" class="priority-icon">`;
}

/** Creates initials from a name. @param {string} name - User name. @returns {string} Initials. */
function getBoardDetailInitials(name) {
  if (!name) return "?";
  let initials = "";
  for (const part of name.split(" ")) {
    initials += part.charAt(0);
  }
  return initials.toUpperCase() || "?";
}

/** Renders one assigned user in the task details. @param {Object} user - Assigned user. @returns {string} HTML markup. */
function renderBoardDetailUser(user) {
  const color = getBoardColor(user.color || "#ccc");
  const initials = escapeBoardText(getBoardDetailInitials(user.name));
  const name = escapeBoardText(user.name || "Unbekannt");
  return `<div class="user-item">
    <div class="user-avatar" style="background-color: ${color};">
      ${initials}
    </div>
    <span class="user-name">${name}</span>
  </div>`;
}

/** Renders assigned users in task details. @param {Array} users - Assigned users. @returns {string} HTML markup. */
function renderAssignedUsers(users) {
  if (!Array.isArray(users) || users.length === 0) {
    return "<p>Keine Benutzer zugewiesen</p>";
  }
  return users.map(renderBoardDetailUser).join("");
}

/** Gets a task's category style. @param {string} category - Category name. @returns {Object} Category style. */
function getCategoryStyle(category) {
  if (category === "User Story") {
    return { text: "User Story", class: "user-story" };
  }
  if (category === "Technical Task") {
    return { text: "Technical Task", class: "technical-task" };
  }
  return { text: "Uncategorized", class: "uncategorized" };
}

/** Applies a category style. @param {string} elementId - Element ID. @param {string} category - Category name. */
function setCategoryStyle(elementId, category) {
  const element = document.getElementById(elementId);
  if (!element) return;
  const style = getCategoryStyle(category);
  element.innerText = style.text;
  element.className = style.class;
}

/** Opens the add-task form for a column. @param {string} columnId - Column ID. */
function openInputPage(columnId) {
  localStorage.setItem("currentColumn", columnId);
  if (window.innerWidth <= 830) {
    window.location.href = "add-task.html";
    return;
  }
  renderAddTask();
}

/** Shows the add-task overlay. */
function renderAddTask() {
  const hero = document.getElementById("hero");
  if (hero) hero.style.display = "flex";
}

/** Saves a subtask completion change. @param {string} taskId - Task ID. @param {number} subtaskIndex - Subtask index. */
async function toggleSubtaskCompletion(taskId, subtaskIndex) {
  const column = findTaskColumn(taskId);
  const tasks = getTasksFromStorage(column);
  const task = findTaskById(tasks, taskId);
  if (!task) return;
  updateSubtaskCompletion(task, subtaskIndex);
  try {
    await patchBoardTask(taskId, { completedSubtasks: task.completedSubtasks });
    saveTasksToStorage(column, tasks);
    updateTaskElement(taskId, task);
  } catch (error) {
    alert("Subtask save failed: " + error.message);
  }
}

/** Reads tasks from local storage. @param {string} columnId - Column ID. @returns {Array} Tasks. */
function getTasksFromStorage(columnId) {
  return JSON.parse(localStorage.getItem(columnId)) || [];
}

/** Saves tasks to local storage. @param {string} columnId - Column ID. @param {Array} tasks - Tasks. */
function saveTasksToStorage(columnId, tasks) {
  localStorage.setItem(columnId, JSON.stringify(tasks));
}

/** Finds a task by ID. @param {Array} tasks - Tasks. @param {string} taskId - Task ID. @returns {Object|undefined} Matching task. */
function findTaskById(tasks, taskId) {
  for (const task of tasks) {
    if (task.id === taskId) return task;
  }
}

/** Toggles a subtask's completion status. @param {Object} task - Task. @param {number} subtaskIndex - Subtask index. */
function updateSubtaskCompletion(task, subtaskIndex) {
  if (!Array.isArray(task.completedSubtasks)) task.completedSubtasks = [];
  const completed = task.completedSubtasks;
  if (!completed.includes(subtaskIndex)) {
    completed.push(subtaskIndex);
    return;
  }
  for (let i = completed.length - 1; i >= 0; i--) {
    if (completed[i] === subtaskIndex) completed.splice(i, 1);
  }
}

/** Refreshes a task card. @param {string} taskId - Task ID. @param {Object} task - Task. */
function updateTaskElement(taskId, task) {
  const taskElement = document.getElementById(taskId);
  if (taskElement) taskElement.outerHTML = renderTask(task);
}

/** Finds a task's column. @param {string} taskId - Task ID. @returns {string|null} Column ID or null. */
function findTaskColumn(taskId) {
  for (const column of BOARD_COLUMNS) {
    if (findTaskById(getTasksFromStorage(column), taskId)) return column;
  }
  return null;
}