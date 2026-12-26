const REQUEST_WEBHOOK_URL = "https://join-issue-collector.app.n8n.cloud/webhook/join-request";

const REQUEST_FIELD_LIMITS = {
  name: 80,
  email: 120,
  subject: 140,
  body: 2500,
};

let isRequestSubmitting = false;

/** Gets a trimmed input value. @param {string} id - Input ID. @returns {string} Value. */
function getInputValue(id) {
  return document.getElementById(id)?.value.trim() || "";
}

/** Collects request form data. @returns {Object} Request data. */
function getRequestData() {
  const name = getInputValue("requestName");
  const email = getInputValue("requestEmail").toLowerCase();
  return {
    name,
    email,
    sender: `${name} <${email}>`,
    subject: getInputValue("requestSubject"),
    body: getInputValue("requestBody"),
  };
}

/** Displays a field error. @param {string} id - Error ID. @param {string} text - Message. */
function setFieldError(id, text) {
  const error = document.getElementById(id);
  if (error) error.textContent = text;
}

/** Updates an input's error style. @param {string} id - Input ID. @param {boolean} hasError - Error state. */
function setInputError(id, hasError) {
  const input = document.getElementById(id);
  input?.classList.toggle("input-error", hasError);
}

/** Gets a required field's validation message. @param {string} value - Input value. @param {number} limit - Maximum length. @param {string} emptyMessage - Required field message. @returns {string} Error text. */
function getRequestFieldError(value, limit, emptyMessage) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return emptyMessage;
  if (text.length > limit) return `Maximum ${limit} characters allowed.`;
  return "";
}

/** Displays a validation result. @param {string} inputId - Input ID. @param {string} errorId - Error ID. @param {string} message - Error text. @returns {boolean} Valid field. */
function applyRequestValidation(inputId, errorId, message) {
  setFieldError(errorId, message);
  setInputError(inputId, Boolean(message));
  return !message;
}

/** Validates the request name. @param {string} name - Name. @returns {boolean} Valid name. */
function validateName(name) {
  const message = getRequestFieldError(
    name, REQUEST_FIELD_LIMITS.name, "Please enter your name."
  );
  return applyRequestValidation("requestName", "nameError", message);
}

/** Validates the email format. @param {string} email - Email. @returns {boolean} Valid format. */
function isRequestEmailValid(email) {
  const pattern = /^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
  return typeof email === "string" && pattern.test(email.trim());
}

/** Validates the request email. @param {string} email - Email. @returns {boolean} Valid email. */
function validateEmail(email) {
  let message = getRequestFieldError(
    email, REQUEST_FIELD_LIMITS.email, "Please enter your email address."
  );
  if (!message && !isRequestEmailValid(email)) {
    message = "Please enter a valid email address.";
  }
  return applyRequestValidation("requestEmail", "emailError", message);
}

/** Validates the request subject. @param {string} subject - Subject. @returns {boolean} Valid subject. */
function validateSubject(subject) {
  const message = getRequestFieldError(
    subject, REQUEST_FIELD_LIMITS.subject, "Please enter a subject."
  );
  return applyRequestValidation("requestSubject", "subjectError", message);
}

/** Validates the request body. @param {string} body - Request text. @returns {boolean} Valid request. */
function validateBody(body) {
  const message = getRequestFieldError(
    body, REQUEST_FIELD_LIMITS.body, "Please enter your request."
  );
  return applyRequestValidation("requestBody", "bodyError", message);
}

/** Validates the complete request form. @param {Object} data - Request data. @returns {boolean} Valid form. */
function validateRequestForm(data) {
  const nameValid = validateName(data.name);
  const emailValid = validateEmail(data.email);
  const subjectValid = validateSubject(data.subject);
  const bodyValid = validateBody(data.body);
  return nameValid && emailValid && subjectValid && bodyValid;
}

/** Saves the email for the stakeholder follow-up page. @param {string} email - Email address. */
function saveIssueCollectorEmail(email) {
  try {
    localStorage.setItem("issueCollectorEmail", email);
  } catch (error) {
    console.warn("Could not save request email locally:", error);
  }
}

/** Displays a form message. @param {string} text - Message. */
function showFormMessage(text) {
  const message = document.getElementById("formMessage");
  if (message) message.textContent = text;
}

/** Updates submission state and button appearance. @param {boolean} loading - Loading state. */
function setLoadingState(loading) {
  isRequestSubmitting = loading;
  const button = document.getElementById("submitRequestButton");
  if (!button) return;
  button.disabled = loading;
  button.classList.toggle("is-loading", loading);
}

/**
 * Creates URL-encoded request data for n8n.
 * @param {Object} data - Request data.
 * @returns {URLSearchParams} Encoded request.
 */
function createRequestParams(data) {
  return new URLSearchParams({
    userId: getRequestUserId(),
    name: data.name,
    email: data.email,
    sender: data.sender,
    subject: data.subject,
    body: data.body,
  });
}

/** Reads the webhook JSON response. @param {Response} response - HTTP response. @returns {Promise<Object|null>} Response data. */
async function readRequestResponse(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/** Creates a request error with its HTTP status. @param {Response} response - HTTP response. @param {Object|null} result - Response data. @returns {Error} Request error. */
function createRequestError(response, result) {
  const message = typeof result?.message === "string"
    ? result.message : "Request failed.";
  return Object.assign(new Error(message), { status: response.status });
}

/**
 * Sends a request to n8n and returns the confirmed response.
 * @param {Object} data - Request data.
 * @returns {Promise<Object>} Response data.
 */
async function sendRequestToN8n(data) {
  const response = await fetch(REQUEST_WEBHOOK_URL, {
    method: "POST",
    body: createRequestParams(data),
  });
  const result = await readRequestResponse(response);
  if (!response.ok || result?.success !== true) {
    throw createRequestError(response, result);
  }
  return result;
}

/** Resets the request form. */
function resetRequestForm() {
  document.getElementById("requestForm")?.reset();
}

/** Returns to the stakeholder page after success. */
function redirectAfterRequest() {
  window.location.href = "./stakeholder.html";
}

/** Shows the success overlay and redirects. */
function showSuccessOverlay() {
  const overlay = document.getElementById("requestSuccessOverlay");
  if (overlay) overlay.style.display = "flex";
  setTimeout(redirectAfterRequest, 1200);
}

/** Handles a confirmed successful request. */
function handleRequestSuccess() {
  resetRequestForm();
  showFormMessage("");
  showSuccessOverlay();
}

/**
 * Handles failed request submissions.
 * @param {Error} error - Request error.
 */
function handleRequestError(error) {
  console.error("Request error:", error);
  showFormMessage(
    "The request could not be confirmed. Please check before trying again."
  );
}

/**
 * Submits a request and handles the confirmed response.
 * @param {Object} data - Request data.
 * @returns {Promise<void>} Submission operation.
 */
async function processRequest(data) {
  if (isRequestSubmitting) return;
  setLoadingState(true);
  showFormMessage("");
  try {
    saveIssueCollectorEmail(data.email);
    const result = await sendRequestToN8n(data);
    handleRequestResult(result);
  } catch (error) {
    handleRequestError(error);
  } finally {
    setLoadingState(false);
  }
}

/**
 * Handles ticket creation and manual review responses.
 * @param {Object} result - Confirmed response data.
 */
function handleRequestResult(result) {
  if (result.manualReview === true) {
    resetRequestForm();
    showFormMessage(result.message);
    return;
  }
  handleRequestSuccess();
}

/** Handles the request form submission. @param {SubmitEvent} event - Submit event. @returns {Promise<void>} Submission operation. */
async function submitRequest(event) {
  event.preventDefault();
  if (isRequestSubmitting) return;
  const data = getRequestData();
  showFormMessage("");
  if (!validateRequestForm(data)) return;
  await processRequest(data);
}

/** Initializes the request form submit handler. */
function initRequestForm() {
  const form = document.getElementById("requestForm");
  form?.addEventListener("submit", submitRequest);
}

document.addEventListener("DOMContentLoaded", initRequestForm);