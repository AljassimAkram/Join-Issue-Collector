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
  const email = getInputValue("requestEmail");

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

  setFieldError(
    "nameError",
    invalid ? "Please enter your name." : ""
  );

  setInputError("requestName", invalid);
}

/**
 * Validates the email field.
 * @param {string} email - Entered email.
 * @returns {void}
 */
function validateEmail(email) {
  const invalid = !email;

  setFieldError(
    "emailError",
    invalid ? "Please enter your email address." : ""
  );

  setInputError("requestEmail", invalid);
}

/**
 * Validates the subject field.
 * @param {string} subject - Entered subject.
 * @returns {void}
 */
function validateSubject(subject) {
  const invalid = !subject;

  setFieldError(
    "subjectError",
    invalid ? "Please enter a subject." : ""
  );

  setInputError("requestSubject", invalid);
}

/**
 * Validates the request body field.
 * @param {string} body - Entered request.
 * @returns {void}
 */
function validateBody(body) {
  const invalid = !body;

  setFieldError(
    "bodyError",
    invalid ? "Please enter your request." : ""
  );

  setInputError("requestBody", invalid);
}

/**
 * Validates all required request fields.
 * @param {Object} data - Request data.
 * @returns {boolean} True if all fields are filled.
 */
function validateRequestForm(data) {
  validateName(data.name);
  validateEmail(data.email);
  validateSubject(data.subject);
  validateBody(data.body);

  return Boolean(
    data.name &&
      data.email &&
      data.subject &&
      data.body
  );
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
  const button = document.getElementById(
    "submitRequestButton"
  );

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
 * Sends request data to n8n.
 * @param {Object} data - Request data.
 * @returns {Promise<void>}
 */
async function sendRequestToN8n(data) {
  await fetch(
    "http://localhost:5678/webhook/join-request",
    {
      method: "POST",
      mode: "no-cors",
      body: createRequestParams(data),
    }
  );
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
  const overlay = document.getElementById(
    "requestSuccessOverlay"
  );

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
 * Handles request errors.
 * @param {Error} error - Request error.
 * @returns {void}
 */
function handleRequestError(error) {
  console.error("Request error:", error);
  showFormMessage("Request could not be sent.");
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

document.addEventListener(
  "DOMContentLoaded",
  initRequestForm
);