let dropDownArrowContactsOverlay = document.getElementById("drop-down-arrow-contacts-overlay");
let dropDownArrowCategory = document.getElementById("drop-down");
let concatListOverlay = document.getElementById("contact-listOverlay");
let selectedPriorityOverlay = "";
let contacStateOverlay = 1;
let categoryState = 1;
let selectedCategory = "";
const categorySelect = document.getElementById("categorySelect");
const selectedCategoryElement = document.getElementById("selected-category");
let body = document.getElementById("body");
let title = document.getElementById("title-input");
let description = document.getElementById("description");
let date =  document.getElementById("date-input");
let titleError = document.getElementById("title-error");
let descriptionError = document.getElementById("description-error");
let dateError = document.getElementById("date-error");
let categoryError = document.getElementById("category-error");
let selectedUsersAddTask = [];

/* renderSubtasksOverlay(); */

/** Öffnet das Dropdown-Menü für die Benutzerliste und wechselt zwischen den Zuständen. */
function openDropDownMenuUserOverlay() { switch (contacStateOverlay) { case 1: concatListOverlay.style.display = "flex";
dropDownArrowContactsOverlay.src = "../Assets/arrow_drop_downaa.png";
contacStateOverlay = 2;
addUserToTaskOverlay();
break;
case 2: concatListOverlay.style.display = "none";
dropDownArrowContactsOverlay.src = "../Assets/arrow_drop_downaa (1).png";
contacStateOverlay = 1;
break;
} }

/** Öffnet das Dropdown-Menü für die Kategorien und wechselt zwischen den Zuständen. */
function openDropDownMenuCategory() { switch (categoryState) { case 1: categorySelect.style.display = "block";
dropDownArrowCategory.src = "../Assets/arrow_drop_downaa.png";
categoryState = 2;
break;
case 2: categorySelect.style.display = "none";
dropDownArrowCategory.src = "../Assets/arrow_drop_downaa (1).png";
categoryState = 1;
break;
} }

/** Fügt dem Task-Overlay Benutzer zur Aufgabe hinzu. */
function addUserToTaskOverlay() { concatListOverlay.innerHTML = "";
loadedContacts.forEach((user, index) => { let isCheckedOverlay = selectedUsersAddTask.includes(user) ? "checked" : "";
let selectedClassOverlay = selectedUsersAddTask.includes(user) ? "selected-user" : "";
let initialsOverlay = user.initialien;
let colorOverlay = user.color;
concatListOverlay.innerHTML += renderAddToTaskContactsOverlay(colorOverlay, initialsOverlay, user, index, isCheckedOverlay, selectedClassOverlay);
});
}

/** Handelt das Klickereignis auf die Checkbox eines Benutzers und fügt den Benutzer bei Bedarf der Liste hinzu oder entfernt ihn. @param {number} index Der Index des Benutzers in der Liste. @param {Event} event Das Klickereignis. */
function checkBoxUserTaskOverlay(index, event) { event.stopPropagation();
const user = loadedContacts[index];
const contactElement = document.querySelectorAll('.contact-overlay')[index];
const checkbox = contactElement.querySelector('input[type="checkbox"]');
if (event.target.tagName !== "INPUT") { checkbox.checked = !checkbox.checked;
} if (checkbox.checked) { if (!selectedUsersAddTask.includes(user)) { selectedUsersAddTask.push(user);
} contactElement.classList.add('selected-user');
} else { selectedUsersAddTask = selectedUsersAddTask.filter((u) => u !== user);
contactElement.classList.remove('selected-user');
} addedUsersOverlay();
}

/** Aktualisiert die Anzeige der hinzugefügten Benutzer im Overlay. */
function addedUsersOverlay() { let addedUsersOverlay = document.getElementById("addedUersOverlay");
let maxVisibleUsersOverlay = 4;
addedUsersOverlay.innerHTML = "";
selectedUsersAddTask.slice(0, maxVisibleUsersOverlay).forEach((user) => { let initialsOverlay = user.initialien;
let colorOverlay = user.color;
addedUsersOverlay.innerHTML += renderAddedUsersOverlay(colorOverlay, initialsOverlay);
});
if (selectedUsersAddTask.length > maxVisibleUsersOverlay) { let remainingCountOvlay = selectedUsersAddTask.length - maxVisibleUsersOverlay;
addedUsersOverlay.innerHTML += renderAddedUsersPlaceholder(`+${remainingCountOvlay}`);
} }

/** Setzt das Formular zurück, einschließlich der hinzugefügten Benutzer, Titel, Beschreibung und anderen Eingabefelder. */
function clearTask() { selectedUsersAddTask = []; title.value = "";
description.value = ""; document.getElementById("addedUersOverlay").innerHTML = "";
date.value = ""; document.getElementById("newSubtaskOverlay").value = "";
document.getElementById("subtaskLabels").innerHTML = ""; document.getElementById("selected-category").innerHTML = "Select task category";
btnMedium.style.backgroundColor = "#FFA800"; imgMedium.src = "../Assets/prio_medium.png";
btnLow.style.backgroundColor = "#ffffff"; imgLow.src = "../Assets/prio_low.png";
btnUrgent.style.backgroundColor = "#ffffff"; imgUrgent.src = "../Assets/prio_urgent.png";
}

/** Wählt eine Kategorie aus und schließt das Dropdown-Menü. @param {string} category Die ausgewählte Kategorie. */
function selectCategory(category) { selectedCategory = category;
selectedCategoryElement.innerText = category;
categorySelect.style.display = "none";
categoryError.style.display = "none";
state = 1;
dropDownArrowCategory.src = "../Assets/arrow_drop_downaa (1).png";
}

/** Creates an internal ticket from the board overlay. */
function createNewTask(title, description, dueDate, priority, category, subtaskListOverlay, selectedUsersAddTask) {
  const { completedSubtasks, totalSubtasks } = countSubtasks(subtaskListOverlay);
  return createInternalTicket({
    title, description, dueDate, priority, category,
    subtasks: subtaskListOverlay, completedSubtasks,
    totalSubtasks, assignedUsers: selectedUsersAddTask
  });
}

/** Speichert eine neue Aufgabe im lokalen Speicher. @param {string} columnId Die ID der Spalte, in der die Aufgabe gespeichert werden soll. @param {Object} newTask Die neue Aufgabe. */
function saveTaskToLocalStorageOverlay(columnId, newTask) { const tasks = JSON.parse(localStorage.getItem(columnId)) || [];
tasks.push(newTask);
localStorage.setItem(columnId, JSON.stringify(tasks));
}

/** Überprüft, ob eine Kategorie ausgewählt wurde. @returns {boolean} True, wenn eine Kategorie ausgewählt wurde, andernfalls false. */
function isCategorySelected() { return selectedCategory !== "";
}

/** Überprüft, ob alle Eingabefelder korrekt ausgefüllt sind, um die Aufgabe hinzuzufügen. */
function checkAddTaks() { let valid = true; if (title.value.length < 1) { titleError.style.display = "flex";
titleError.innerHTML = "Bitte Fügen Sie einen Titel hinzu"; valid = false;
} if (description.value.length < 1) { descriptionError.innerHTML = "Bitte Fügen Sie eine Beschreibung hinzu"; descriptionError.style.display = "flex";
valid = false; } if (date.value.length < 1) { dateError.style.display = "flex";
dateError.innerHTML = "Bitte ein Datum auswählen"; valid = false;
} if (!isCategorySelected()) { categoryError.style.display = "flex"; categoryError.innerHTML = "Bitte wählen Sie eine Kategorie für die Aufgabe aus";
valid = false; } if (valid) { addTaskMsg();
} }

  /** Löscht die Fehlermeldung für den Titel. */
function clearTitleError() { titleError.innerHTML = "";
}

/** Löscht die Fehlermeldung für die Beschreibung. */
function clearDescriptionError() { descriptionError.innerHTML = "";
}

/** Löscht die Fehlermeldung für das Datum. */
function clearDateError() { dateError.innerHTML = "";
}

//** Saves a new overlay task in Triage. */
async function addTask() {
  const task = createNewTask(
    getFormInputValue("title-input"), getFormInputValue("description"),
    getFormInputValue("date-input"), selectedPriorityOverlay || "medium",
    selectedCategory, subtaskListOverlay, selectedUsersAddTask
  );
  try {
    await saveTaskToFirebase(task);
    saveTaskToLocalStorageOverlay("triage", task);
    window.location.href = "board.html";
  } catch (error) {
    alert("Task could not be saved: " + error.message);
  }
}

/** Saves the task before navigating to the board. */
async function addTaskMsg() {
  await addTask();
}

document.getElementById('add-task-mobile').addEventListener('click', () => { if (window.innerWidth < 830) { window.location.href = '../HTML/add-task.html';
} });

/** Schließt das Overlay und setzt alle Felder zurück. */
function closeOverlay() { selectedUsersAddTask = []; title.value = "";
description.value = ""; document.getElementById("addedUersOverlay").innerHTML = "";
date.value = ""; document.getElementById("newSubtaskOverlay").value = "";
document.getElementById("subtaskLabels").innerHTML = ""; document.getElementById("selected-category").innerHTML = "Select task category";
btnMedium.style.backgroundColor = "#FFA800"; imgMedium.src = "../Assets/prio_medium.png";
btnLow.style.backgroundColor = "#ffffff"; imgLow.src = "../Assets/prio_low.png";
btnUrgent.style.backgroundColor = "#ffffff"; imgUrgent.src = "../Assets/prio_urgent.png";
let hero = document.getElementById("hero"); hero.style.display = "none";
}
