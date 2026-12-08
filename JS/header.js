/** Schaltet das Benutzer-Menü und das Overlay ein oder aus. Diese Funktion wird verwendet, um das Benutzer-Menü und das Overlay-Element bei Bedarf ein- oder auszublenden. */
function toggleUsrMenu() { document.getElementById("usr-menu").classList.toggle('usr-menu-closed');
document.getElementById("ar-overlay").classList.toggle('ar-overlay-closed');
}

/**
 * Signs out the user and clears local session data.
 * @param {Event} [event] - Optional logout click event.
 * @returns {Promise<void>}
 */
async function logOut(event) {
  event?.preventDefault();
  const target = event?.currentTarget?.href;
  const { auth } = await import("./firebase-auth.js");
  await auth.signOut();
  localStorage.removeItem("currentUser");
  localStorage.removeItem("loggedInUser");
  if (target) window.location.href = target;
}