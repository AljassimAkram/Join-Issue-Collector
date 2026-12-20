/** Priority icons used by the summary. @constant {Object} */
const priorityIcons = {
  urgent: "../Assets/prio_arrow_white.png",
  medium: "../Assets/prio_medium.png",
  low: "../Assets/prio_arrowDown_white.png",
};

const summaryColumnKeys = {
  triage: "triage",
  todo: "todo",
  inProgress: "in-progress",
  awaitFeedback: "await-feedback",
  done: "done",
};

/** Initializes the summary and refreshes its metrics. @returns {Promise<void>} Initialization. */
async function initSummary() {
  if (!getSummarySession()) return;
  await fetchAndStoreTasks();
  loadTasksFromLocalStorage();
  displayTaskCounts();
  displayTotalTaskCount();
  displayNextDueTask();
  displayEmailRequestCount();
  time();
}

/** Determines the greeting for the current time. */
function time() {
  const hour = new Date().getHours();
  let greeting = "Good Evening";
  if (hour < 12) greeting = "Good Morning";
  else if (hour < 19) greeting = "Good Afternoon";
  renderRegardsUser(greeting);
  renderRegardsUserMobile(greeting);
}

/** Gets the local session. @returns {Object|null} Session user. */
function getSummarySession() {
  try {
    const user = JSON.parse(localStorage.getItem("loggedInUser") || "null");
    return user && typeof user === "object" && !Array.isArray(user) ? user : null;
  } catch {
    return null;
  }
}

/** Renders a greeting in the given container. @param {string} id - Element ID. @param {string} greeting - Greeting. */
function renderSummaryGreeting(id, greeting) {
  const element = document.getElementById(id);
  if (!element) return;
  const name = getSummarySession()?.name || "";
  element.innerHTML = name
    ? regardsUserTemplate(greeting, name)
    : regardsGastTemplate(greeting, "");
}

/** Renders the desktop greeting. @param {string} greeting - Greeting. */
function renderRegardsUser(greeting) {
  renderSummaryGreeting("regardsUser", greeting);
}

/** Renders the mobile greeting. @param {string} greeting - Greeting. */
function renderRegardsUserMobile(greeting) {
  renderSummaryGreeting("regardsUserMobile", greeting);
}

/** Reads cached tasks from a board column. @param {string} key - Storage key. @returns {Object[]} Cached tasks. */
function readSummaryTasks(key) {
  try {
    const tasks = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(tasks)) return [];
    return tasks.filter(isSummaryTask);
  } catch {
    return [];
  }
}

/** Checks whether a cached task is an object. @param {unknown} task - Cached value. @returns {boolean} Valid task. */
function isSummaryTask(task) {
  return Boolean(task && typeof task === "object" && !Array.isArray(task));
}

/** Loads all five board columns from local storage. */
function loadTasksFromLocalStorage() {
  allTasks = {};
  for (const [category, key] of Object.entries(summaryColumnKeys)) {
    allTasks[category] = readSummaryTasks(key);
  }
}

/** Gets tasks for one summary category. @param {string} category - Category name. @returns {Object[]} Tasks. */
function getSummaryCategoryTasks(category) {
  return Array.isArray(allTasks[category]) ? allTasks[category] : [];
}

/** Counts tasks in a category. @param {string} category - Category name. @returns {number} Task count. */
function getTaskCount(category) {
  return getSummaryCategoryTasks(category).length;
}

/** Updates a numerical dashboard metric. @param {string} id - Element ID. @param {number} count - Metric value. */
function setSummaryCount(id, count) {
  const element = document.getElementById(id);
  if (element) element.textContent = count;
}

/** Displays individual board column counts. */
function displayTaskCounts() {
  for (const category of Object.keys(summaryColumnKeys)) {
    setSummaryCount(`${category}Count`, getTaskCount(category));
  }
}

/** Counts all board tasks, including Triage. @returns {number} Total tasks. */
function getTotalTaskCount() {
  let total = 0;
  for (const category of Object.keys(summaryColumnKeys)) {
    total += getTaskCount(category);
  }
  return total;
}

/** Displays the total board task count. */
function displayTotalTaskCount() {
  setSummaryCount("totalTaskCount", getTotalTaskCount());
}

/** Parses a valid ISO due date. @param {string} value - Due date. @returns {Date|null} Parsed date. */
function getSummaryDueDate(value) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const date = new Date(`${text}T00:00:00Z`);
  if (!Number.isFinite(date.getTime())) return null;
  return date.toISOString().slice(0, 10) === text ? date : null;
}

/** Collects unfinished tasks from all active columns. @returns {Object[]} Open tasks. */
function getOpenSummaryTasks() {
  const tasks = [];
  for (const category of Object.keys(summaryColumnKeys)) {
    if (category !== "done") tasks.push(...getSummaryCategoryTasks(category));
  }
  return tasks;
}

/** Finds the earliest deadline among unfinished tasks. @returns {Object|null} Next task. */
function getNextDueTask() {
  let nextTask = null;
  let earliest = Infinity;
  for (const task of getOpenSummaryTasks()) {
    const date = getSummaryDueDate(task.dueDate);
    if (date && date.getTime() < earliest) {
      earliest = date.getTime();
      nextTask = task;
    }
  }
  return nextTask;
}

/** Formats a date for the summary. @param {string} dateString - ISO date. @returns {string} Formatted date. */
function formatDateLong(dateString) {
  const date = getSummaryDueDate(dateString);
  if (!date) return "No due date";
  return date.toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC"
  });
}

/** Normalizes the task priority. @param {string} priority - Priority. @returns {string} Valid priority. */
function normalizeSummaryPriority(priority) {
  const value = String(priority ?? "").toLowerCase();
  return ["urgent", "medium", "low"].includes(value) ? value : "medium";
}

/** Gets the priority icon. @param {string} priority - Priority. @returns {string} Image path. */
function getPriorityIcon(priority) {
  return priorityIcons[normalizeSummaryPriority(priority)];
}

/** Gets the priority CSS class. @param {string} priority - Priority. @returns {string} CSS class. */
function getPriorityClass(priority) {
  return `prio-${normalizeSummaryPriority(priority)}`;
}

/** Gets the display label for a priority. @param {string} priority - Priority. @returns {string} Priority label. */
function getPriorityText(priority) {
  const value = normalizeSummaryPriority(priority);
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Renders the deadline card. @param {Object} task - Task with a due date. @returns {string} HTML. */
function renderSummaryDeadline(task) {
  return getDueDateTemplate(
    getPriorityIcon(task.priority),
    formatDateLong(task.dueDate),
    getPriorityText(task.priority)
  );
}

/** Displays the next unfinished task deadline. */
function displayNextDueTask() {
  const element = document.getElementById("task-info");
  if (!element) return;
  const task = getNextDueTask();
  element.innerHTML = task
    ? renderSummaryDeadline(task)
    : "<p>Keine anstehenden Aufgaben gefunden.</p>";
}

/** Checks whether a task was AI-generated. @param {Object} task - Ticket. @returns {boolean} AI-generated ticket. */
function isSummaryAiTicket(task) {
  return task.aiGenerated === true || task.isAiGenerated === true;
}

/** Counts AI-generated tickets across all five columns. @returns {number} AI ticket count. */
function getEmailRequestCount() {
  let count = 0;
  for (const key of Object.values(summaryColumnKeys)) {
    count += readSummaryTasks(key).filter(isSummaryAiTicket).length;
  }
  return count;
}

/** Displays the AI ticket count in the existing request card. */
function displayEmailRequestCount() {
  setSummaryCount("emailRequestCount", getEmailRequestCount());
}