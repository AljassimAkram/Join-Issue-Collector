/**
 * Loads shared board tickets and updates local storage.
 * @returns {Promise<void>}
 */
async function fetchAndStoreTasks() {
  try {
    const firebase = await getTaskFirebase();
    if (!firebase) return;
    const tickets = await fetchBoardTickets(firebase);
    saveTasksInLocalStorage(tickets);
  } catch (error) {
    console.error("Firebase loading failed:", error);
  }
}

/**
 * Loads and groups tickets from Firebase.
 * @param {Object} firebase - Authenticated Firebase services.
 * @returns {Promise<Object>} Grouped tickets.
 */
async function fetchBoardTickets(firebase) {
  const snapshot = await firebase.get(
    firebase.ref(firebase.db, "boardTickets"),
  );
  return groupBoardTickets(snapshot.val() || {});
}

/**
 * Stores all board columns in local storage.
 * @param {Object} projectTasks - Grouped tickets.
 * @returns {void}
 */
function saveTasksInLocalStorage(projectTasks) {
  for (const columnId of BOARD_COLUMNS) {
    const column = getFirebaseColumnName(columnId);
    const tasks = asArray(projectTasks[column]);
    localStorage.setItem(columnId, JSON.stringify(tasks));
  }
}

/**
 * Converts a local column ID into a Firebase column name.
 * @param {string} columnId - Local column identifier.
 * @returns {string|undefined} Firebase column name.
 */
function getFirebaseColumnName(columnId) {
  const columnNames = {
    triage: "triage",
    todo: "todo",
    "in-progress": "inProgress",
    "await-feedback": "awaitFeedback",
    done: "done",
  };
  return BOARD_COLUMNS.includes(columnId)
    ? columnNames[columnId] : undefined;
}

/**
 * Saves a column to the legacy Firebase task path.
 * @param {string} columnId - Local column identifier.
 * @returns {Promise<void>}
 */
async function saveColumnToFirebase(columnId) {
  try {
    const column = getFirebaseColumnName(columnId);
    const firebase = await getTaskFirebase();
    if (!firebase || !column) return;
    const tasks = JSON.parse(localStorage.getItem(columnId)) || [];
    const path = `tasks/${TASKS_PROJECT_ID}/${column}`;
    await firebase.set(firebase.ref(firebase.db, path), tasks);
  } catch (error) {
    console.error("Firebase save failed:", error);
  }
}

/**
 * Checks the format of a board ticket ID.
 * @param {string} id - Ticket ID.
 * @returns {boolean} Whether the ID is valid.
 */
function isValidBoardTicketId(id) {
  return typeof id === "string" && /^[a-zA-Z0-9_-]+$/.test(id);
}

/**
 * Builds a reference to an individual board ticket.
 * @param {Object} firebase - Firebase services.
 * @param {string} id - Ticket ID.
 * @returns {Object} Firebase database reference.
 */
function getBoardTicketRef(firebase, id) {
  if (!isValidBoardTicketId(id)) {
    throw new Error("Invalid ticket ID.");
  }
  return firebase.ref(firebase.db, `boardTickets/${id}`);
}

/**
 * Updates selected fields of a board ticket.
 * @param {string} id - Ticket ID.
 * @param {Object} changes - Fields to update.
 * @returns {Promise<void>}
 */
async function patchBoardTask(id, changes) {
  const firebase = await getTaskFirebase();
  if (!firebase) return;
  await firebase.update(getBoardTicketRef(firebase, id), changes);
}

/**
 * Saves an individual ticket to Firebase.
 * @param {Object} task - Ticket to save.
 * @returns {Promise<void>}
 */
async function saveTaskToFirebase(task) {
  const firebase = await getTaskFirebase();
  if (!firebase) return;
  await firebase.set(getBoardTicketRef(firebase, task.id), task);
}

/**
 * Converts database objects or arrays into an array.
 * @param {*} value - Stored data.
 * @returns {Array} Normalized array.
 */
function asArray(value) {
  if (!value || typeof value !== "object") return [];
  return Object.values(value).filter((item) => item != null);
}

/**
 * Normalizes an internal or external ticket.
 * @param {string} id - Ticket ID.
 * @param {Object} task - Original ticket.
 * @returns {Object} Normalized ticket.
 */
function normalizeBoardTask(id, task) {
  return {
    ...task,
    id,
    status: BOARD_COLUMNS.includes(task.status) ? task.status : "triage",
    ...normalizeTaskSubtasks(task),
    ...normalizeTaskDetails(task),
  };
}

/**
 * Returns subtask entries while preserving their original keys.
 * @param {*} value - Stored subtasks.
 * @returns {Array} Subtask entries.
 */
function getTaskSubtaskEntries(value) {
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).filter(([, subtask]) => subtask != null);
}

/**
 * Extracts the text of a stored subtask.
 * @param {*} subtask - Stored subtask.
 * @returns {string} Subtask text.
 */
function normalizeSubtaskText(subtask) {
  return typeof subtask === "string"
    ? subtask : String(subtask?.title ?? "");
}

/**
 * Converts a stored completion index into a number.
 * @param {*} value - Stored index.
 * @returns {number} Numeric index or NaN.
 */
function normalizeSubtaskIndex(value) {
  if (typeof value === "number") return value;
  return typeof value === "string" && /^\d+$/.test(value)
    ? Number(value) : NaN;
}

/**
 * Maps stored completion indices to the normalized subtask list.
 * @param {Array} entries - Original subtask entries.
 * @param {*} value - Stored completion indices.
 * @returns {number[]} Completed subtask indices.
 */
function getCompletedSubtaskIndices(entries, value) {
  const completed = asArray(value);
  const indices = new Set(completed.map(normalizeSubtaskIndex));
  return entries.flatMap(([key, subtask], index) => {
    const sourceIndex = /^\d+$/.test(key) ? Number(key) : index;
    const checked = completed.length
      ? indices.has(sourceIndex) : subtask?.completed === true;
    return checked ? [index] : [];
  });
}

/**
 * Normalizes subtasks and their completion status.
 * @param {Object} task - Original ticket.
 * @returns {Object} Normalized subtask data.
 */
function normalizeTaskSubtasks(task) {
  const entries = getTaskSubtaskEntries(task.subtasks);
  return {
    subtasks: entries.map(([, subtask]) => normalizeSubtaskText(subtask)),
    completedSubtasks: getCompletedSubtaskIndices(entries, task.completedSubtasks),
    totalSubtasks: entries.length,
  };
}

/**
 * Normalizes category, priority, users and AI metadata.
 * @param {Object} task - Original ticket.
 * @returns {Object} Normalized ticket details.
 */
function normalizeTaskDetails(task) {
  return {
    category: task.category === "User Story" ? "User Story" : "Technical Task",
    priority: ["urgent", "medium", "low"].includes(task.priority)
      ? task.priority : "medium",
    assignedUsers: asArray(task.assignedUsers)
      .filter(isValidStoredContact)
      .map(formatContact),
    aiGenerated: task.aiGenerated === true || task.isAiGenerated === true,
  };
}

/**
 * Checks whether a stored ticket is an object.
 * @param {*} task - Stored ticket.
 * @returns {boolean} Whether the ticket is usable.
 */
function isStoredBoardTicket(task) {
  return Boolean(task && typeof task === "object" && !Array.isArray(task));
}

/**
 * Groups tickets by their board column.
 * @param {Object} tickets - Stored tickets.
 * @returns {Object} Grouped tickets.
 */
function groupBoardTickets(tickets) {
  const groups = {};
  for (const [id, task] of Object.entries(tickets || {})) {
    if (!isValidBoardTicketId(id) || !isStoredBoardTicket(task)) continue;
    const normalized = normalizeBoardTask(id, task);
    const column = getFirebaseColumnName(normalized.status);
    (groups[column] ||= []).push(normalized);
  }
  return groups;
}

/**
 * Creates an internal ticket with creator information.
 * @param {Object} fields - Ticket fields.
 * @returns {Object} New internal ticket.
 */
function createInternalTicket(fields) {
  const user = JSON.parse(localStorage.getItem("loggedInUser") || "{}") || {};
  return {
    ...fields,
    id: `task-${crypto.randomUUID()}`,
    status: "triage",
    creator: user.email || "Guest",
    creatorName: user.name || "Guest",
    creatorEmail: user.email || "",
    creatorType: "internal",
    lastNotifiedStatus: "triage",
  };
}

/**
 * Deletes an individual ticket from Firebase.
 * @param {string} id - Ticket ID.
 * @returns {Promise<void>}
 */
async function removeBoardTask(id) {
  const firebase = await getTaskFirebase();
  if (!firebase) return;
  await firebase.set(getBoardTicketRef(firebase, id), null);
}