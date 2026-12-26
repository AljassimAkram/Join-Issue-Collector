/**
 * Returns the persistent browser ID for request tracking.
 * @returns {string} Unique browser ID.
 */
function getRequestUserId() {
  let userId = localStorage.getItem("issueCollectorUserId");
  if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem("issueCollectorUserId", userId);
  }
  return userId;
}