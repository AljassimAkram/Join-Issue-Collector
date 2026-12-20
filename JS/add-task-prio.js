let btnUrgent = document.getElementById("btn-urgent");
let imgUrgent = document.getElementById("urgent-img");
let btnMedium = document.getElementById("btn-medium");
let imgMedium = document.getElementById("medium-img");
let btnLow = document.getElementById("btn-low");
let imgLow = document.getElementById("low-img");

const taskPriorityColors = {
  urgent: "#FF3B30",
  medium: "#FFA800",
  low: "#4CD964",
};

let imgSources = {
  urgent: [
    "../Assets/prio_arrow_white.png",
    "../Assets/prio_line_orange.png",
    "../Assets/prio_low.png",
  ],
  medium: [
    "../Assets/prio_urgent.png",
    "../Assets/prio_medium.png",
    "../Assets/prio_low.png",
  ],
  low: [
    "../Assets/prio_urgent.png",
    "../Assets/prio_line_orange.png",
    "../Assets/prio_arrowDown_white.png",
  ],
};

/**
 * Updates the selected priority and its visual appearance.
 * @param {string} priority - Selected priority.
 */
function changeColorPrioBtn(priority) {
  if (!["urgent", "medium", "low"].includes(priority)) return;
  resetButtonStyles();
  selectedPriority = priority;
  setButtonStyles(priority, taskPriorityColors[priority]);
  setImageSources(imgSources[priority]);
}

/** Resets all priority buttons to their default styles. */
function resetButtonStyles() {
  for (const button of [btnUrgent, btnMedium, btnLow]) {
    if (!button) continue;
    button.style.backgroundColor = "#ffffff";
    button.style.color = "#000000";
  }
}

/**
 * Applies the selected priority button styles.
 * @param {string} priority - Selected priority.
 * @param {string} bgColor - Background color.
 */
function setButtonStyles(priority, bgColor) {
  const buttons = {
    urgent: btnUrgent,
    medium: btnMedium,
    low: btnLow,
  };
  if (!["urgent", "medium", "low"].includes(priority)) return;
  const button = buttons[priority];
  if (!button) return;
  button.style.backgroundColor = bgColor;
  button.style.color = "#ffffff";
}

/**
 * Updates the priority icon sources.
 * @param {string[]} imgSources - Urgent, medium and low icon paths.
 */
function setImageSources(imgSources) {
  if (!Array.isArray(imgSources)) return;
  const [urgentImgSrc, mediumImgSrc, lowImgSrc] = imgSources;
  if (imgUrgent && urgentImgSrc) imgUrgent.src = urgentImgSrc;
  if (imgMedium && mediumImgSrc) imgMedium.src = mediumImgSrc;
  if (imgLow && lowImgSrc) imgLow.src = lowImgSrc;
}