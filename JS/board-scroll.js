let scrollContainer = null;
let scrollStartX = 0;
let initialScrollLeft = 0;
let hasScrolled = false;

/**
 * Starts horizontal scrolling with the mouse.
 * @param {MouseEvent} event - Mouse down event.
 */
function startBoardScroll(event) {
  hasScrolled = false;
  if (window.innerWidth > 830 || event.button !== 0) return;
  if (event.target.closest(".move-task-area")) return;
  const container = event.target.closest(".task-container");
  if (!container) return;
  scrollContainer = container;
  scrollStartX = event.clientX;
  initialScrollLeft = container.scrollLeft;
}

/**
 * Scrolls the active task container horizontally.
 * @param {MouseEvent} event - Mouse move event.
 */
function moveBoardScroll(event) {
  if (!scrollContainer) return;
  const distance = event.clientX - scrollStartX;
  if (!hasScrolled && Math.abs(distance) < 5) return;
  hasScrolled = true;
  event.preventDefault();
  scrollContainer.classList.add("is-scrolling");
  scrollContainer.scrollLeft = initialScrollLeft - distance;
}

/**
 * Stops horizontal scrolling.
 */
function stopBoardScroll() {
  if (!scrollContainer) return;
  scrollContainer.classList.remove("is-scrolling");
  scrollContainer = null;
}

/**
 * Prevents opening task details after scrolling.
 * @param {MouseEvent} event - Click event.
 */
function preventBoardScrollClick(event) {
  if (!hasScrolled) return;
  hasScrolled = false;
  if (!event.target.closest(".task-container")) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

/**
 * Prevents native dragging on smaller screens.
 * @param {DragEvent} event - Drag start event.
 */
function preventMobileDrag(event) {
  if (window.innerWidth > 830) return;
  if (event.target.closest(".task-container")) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}

document.addEventListener("mousedown", startBoardScroll);
document.addEventListener("mousemove", moveBoardScroll);
document.addEventListener("mouseup", stopBoardScroll);
document.addEventListener("click", preventBoardScrollClick, true);
document.addEventListener("dragstart", preventMobileDrag, true);
window.addEventListener("blur", stopBoardScroll);
window.addEventListener("resize", stopBoardScroll);