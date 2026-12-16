/**
 * Returns a trimmed input value.
 * @param {string} id - Element ID.
 * @returns {string} Trimmed value.
 */
function getInputValue(id) {
  return document.getElementById(id).value.trim();
}

/**
 * Collects request form data.
 * @returns {Object} Request data.
 */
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

/**
 * Displays an error below a form field.
 * @param {string} id - Error element ID.
 * @param {string} text - Error message.
 * @returns {void}
 */
function setFieldError(id, text) {
  const error = document.getElementById(id);

  if (error) {
    error.textContent = text;
  }
}

/**
 * Adds or removes the error style from an input.
 * @param {string} id - Input element ID.
 * @param {boolean} hasError - Whether the field has an error.
 * @returns {void}
 */
function setInputError(id, hasError) {
  const input = document.getElementById(id);

  if (!input) return;

  input.classList.toggle("input-error", hasError);
}

/**
 * Validates the name field.
 * @param {string} name - Entered name.
 * @returns {void}
 */
function validateName(name) {
  const invalid = !name;

  setFieldError("nameError", invalid ? "Please enter your name." : "");

  setInputError("requestName", invalid);
}

/**
 * Validates the entered email address.
 * @param {string} email - Entered email.
 * @returns {boolean} Whether the email is valid.
 */
function validateEmail(email) {
  const pattern =
    /^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;
  const valid = pattern.test(email.trim());
  setFieldError(
    "emailError",
    valid ? "" : "Please enter a valid email address.",
  );
  setInputError("requestEmail", !valid);
  return valid;
}

/**
 * Validates the subject field.
 * @param {string} subject - Entered subject.
 * @returns {void}
 */
function validateSubject(subject) {
  const invalid = !subject;

  setFieldError("subjectError", invalid ? "Please enter a subject." : "");

  setInputError("requestSubject", invalid);
}

/**
 * Validates the request body field.
 * @param {string} body - Entered request.
 * @returns {void}
 */
function validateBody(body) {
  const invalid = !body;

  setFieldError("bodyError", invalid ? "Please enter your request." : "");

  setInputError("requestBody", invalid);
}

/**
 * Validates all request form fields before submission.
 * @param {Object} data - Request data.
 * @returns {boolean} Whether the form is valid.
 */
function validateRequestForm(data) {
  validateName(data.name);
  const validEmail = validateEmail(data.email);
  validateSubject(data.subject);
  validateBody(data.body);

  return Boolean(data.name && validEmail && data.subject && data.body);
}

/**
 * Saves the current user email locally.
 * @param {string} email - User email.
 * @returns {void}
 */
function saveIssueCollectorEmail(email) {
  localStorage.setItem("issueCollectorEmail", email);
}

/**
 * Displays a form message.
 * @param {string} text - Message text.
 * @returns {void}
 */
function showFormMessage(text) {
  const message = document.getElementById("formMessage");

  if (message) {
    message.textContent = text;
  }
}

/**
 * Updates the submit button state.
 * @param {boolean} loading - Loading state.
 * @returns {void}
 */
function setLoadingState(loading) {
  const button = document.getElementById("submitRequestButton");

  if (!button) return;

  button.disabled = loading;
  button.classList.toggle("is-loading", loading);
}

/**
 * Creates URL parameters for n8n.
 * @param {Object} data - Request data.
 * @returns {URLSearchParams} Request parameters.
 */
function createRequestParams(data) {
  return new URLSearchParams({
    name: data.name,
    email: data.email,
    sender: data.sender,
    subject: data.subject,
    body: data.body,
  });
}

/**
 * Sends request data to n8n and verifies the response.
 * @param {Object} data - Request data.
 * @returns {Promise<void>}
 */
async function sendRequestToN8n(data) {
  const response = await fetch(
    "http://localhost:5678/webhook-test/join-request",
    { method: "POST", body: new URLSearchParams(data) },
  );
  const result = await response.json();

  if (!response.ok || result.success !== true) {
    throw Object.assign(new Error(result.message || "Request failed."), {
      status: response.status,
    });
  }
}

/**
 * Resets the request form.
 * @returns {void}
 */
function resetRequestForm() {
  const form = document.getElementById("requestForm");

  if (form) {
    form.reset();
  }
}

/**
 * Shows the success overlay.
 * @returns {void}
 */
function showSuccessOverlay() {
  const overlay = document.getElementById("requestSuccessOverlay");

  if (!overlay) return;

  overlay.style.display = "flex";

  setTimeout(() => {
    window.location.href = "./stakeholder.html";
  }, 1200);
}

/**
 * Handles successful request submission.
 * @returns {void}
 */
function handleRequestSuccess() {
  resetRequestForm();
  showFormMessage("");
  showSuccessOverlay();
}

/**
 * Handles failed request submissions.
 * @param {Error} error - Request error.
 * @returns {void}
 */
function handleRequestError(error) {
  console.error("Request error:", error);

  if (error.status === 429) {
    window.location.href = "./stakeholder-limit.html";
    return;
  }

  showFormMessage("Request could not be sent. Please try again.");
}

/**
 * Processes the request submission.
 * @param {Object} data - Request data.
 * @returns {Promise<void>}
 */
async function processRequest(data) {
  setLoadingState(true);
  showFormMessage("");
  try {
    await sendRequestToN8n(data);
    handleRequestSuccess();
  } catch (error) {
    handleRequestError(error);
  } finally {
    setLoadingState(false);
  }
}

/**
 * Handles form submission.
 * @param {SubmitEvent} event - Submit event.
 * @returns {Promise<void>}
 */
async function submitRequest(event) {
  event.preventDefault();

  const data = getRequestData();
  showFormMessage("");

  if (!validateRequestForm(data)) {
    return;
  }

  saveIssueCollectorEmail(data.email);
  await processRequest(data);
}

/**
 * Initializes the request form.
 * @returns {void}
 */
function initRequestForm() {
  const form = document.getElementById("requestForm");

  if (form) {
    form.addEventListener("submit", submitRequest);
  }
}

document.addEventListener("DOMContentLoaded", initRequestForm);
