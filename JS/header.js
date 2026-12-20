/** Toggles the user menu and synchronizes its overlay. */
function toggleUsrMenu() {
  const menu = document.getElementById("usr-menu");
  const overlay = document.getElementById("ar-overlay");
  if (!menu || !overlay) return;
  const closed = menu.classList.toggle("usr-menu-closed");
  overlay.classList.toggle("ar-overlay-closed", !closed);
}

/** Removes local session data after successful sign-out. */
function clearHeaderSession() {
  localStorage.removeItem("currentUser");
  localStorage.removeItem("loggedInUser");
}

/**
 * Signs out the user and optionally redirects to the login page.
 * @param {Event} [event] - Optional logout click event.
 * @returns {Promise<void>}
 */
async function logOut(event) {
  event?.preventDefault();
  const target = event?.currentTarget?.href;
  try {
    const { auth } = await import("./firebase-auth.js");
    await auth.signOut();
    clearHeaderSession();
    if (target) window.location.href = target;
  } catch (error) {
    if (!event) throw error;
    console.error("Logout failed:", error);
    alert("Logout failed. Please try again.");
  }
}