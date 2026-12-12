
// ==========================================
// ISSUE & EFFORT TRACKER
// ==========================================

// CUSTOMIZE YOUR OPTIONS HERE

const issueOptions = [
  "Issue option 1",
  "Issue option 2",
  "Issue option 3"
];

const effortOptions = [
  "Effort option 1",
  "Effort option 2",
  "Effort option 3"
];

// ==========================================
// APP SETUP
// ==========================================

const recordsElement = document.getElementById("records");
const mainButton = document.getElementById("main-button");
const solveButton = document.getElementById("solve-button");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const modalStep = document.getElementById("modal-step");
const modalDescription = document.getElementById("modal-description");
const modalOptions = document.getElementById("modal-options");
const closeModalButton = document.getElementById("close-modal");

const STORAGE_KEY = "issue-effort-tracker-data";

let records = loadRecords();
let currentRecord = null;
let pendingEffort = null;

// ==========================================
// SAVING DATA
// ==========================================

function loadRecords() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(record =>
      record &&
      typeof record.issue === "string" &&
      Array.isArray(record.efforts)
    );
  } catch (error) {
    console.error("Could not load saved records:", error);
    return [];
  }
}

function saveRecords() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(records)
    );
  } catch (error) {
    alert("Your changes could not be saved. Check your browser storage.");
    console.error("Could not save records:", error);
  }
}

// ==========================================
// FIND CURRENT ISSUE
// ==========================================

function getActiveRecord() {
  return [...records].reverse().find(record => !record.solved)
    || null;
}

// ==========================================
// DISPLAY RECORDS
// ==========================================

function render() {
  recordsElement.replaceChildren();

  if (records.length === 0) {
    const empty = document.createElement("div");
    empty.id = "empty-state";

    const first = document.createElement("p");
    first.textContent = "Nothing logged yet.";

    const second = document.createElement("p");
    second.textContent = "Your issues and efforts will appear here.";

    empty.append(first, second);
    recordsElement.append(empty);
  }

  records.forEach(record => {
    const card = document.createElement("article");
    card.className = "issue-card";

    // ISSUE HEADING

    const issueHeading = document.createElement("div");
    issueHeading.className = "section-label";
    issueHeading.textContent = "Issue";

    const issueName = document.createElement("div");
    issueName.className = "issue-name";
    issueName.textContent = record.issue;

    card.append(issueHeading, issueName);

    // EFFORTS

    if (record.efforts.length > 0) {
      const effortsSection = document.createElement("section");
      effortsSection.className = "efforts-section";

      const effortsHeading = document.createElement("div");
      effortsHeading.className = "section-label";
      effortsHeading.textContent = "Efforts";

      effortsSection.append(effortsHeading);

      record.efforts.forEach(effort => {
        const row = document.createElement("div");
        row.className = "effort-row";

        const name = document.createElement("span");
        name.className = "effort-name";
        name.textContent = effort.name;

        const rating = document.createElement("span");
        rating.className = "rating";

        rating.textContent = effort.helpful ? "👍" : "👎";

        rating.setAttribute(
          "aria-label",
          effort.helpful ? "Helpful" : "Not helpful"
        );

        row.append(name, rating);
        effortsSection.append(row);
      });

      card.append(effortsSection);
    }

    // SOLVED STATUS

    if (record.solved) {
      const solved = document.createElement("div");
      solved.className = "solved-label";
      solved.textContent = "✓ Solved";

      card.append(solved);
    }

    recordsElement.append(card);
  });

  // UPDATE BUTTONS

  const activeRecord = getActiveRecord();

  if (activeRecord) {
    mainButton.textContent = "+ Log efforts";
    solveButton.hidden = false;
  } else {
    mainButton.textContent = "+ Log issue";
    solveButton.hidden = true;
  }
}

// ==========================================
// POPUP FUNCTIONS
// ==========================================

function openModal(step) {
  modal.removeAttribute("hidden");
  modalOptions.replaceChildren();

  if (step === "issue") {
    modalStep.textContent = "NEW ENTRY";
    modalTitle.textContent = "Choose an issue";
    modalDescription.textContent =
      "What would you like to log?";

    showOptions(issueOptions, handleIssueChoice);
  }

  if (step === "effort") {
    modalStep.textContent = "ADD EFFORT";
    modalTitle.textContent = "Choose an effort";
    modalDescription.textContent =
      "What did you try?";

    showOptions(effortOptions, handleEffortChoice);
  }

  if (step === "rating") {
    modalStep.textContent = "REFLECTION";
    modalTitle.textContent = "Was this effort helpful?";
    modalDescription.textContent =
      "Did this effort help you?";

    showOptions(["Yes", "No"], handleRatingChoice);
  }
}

function closeModal() {
  modal.setAttribute("hidden", "");
  pendingEffort = null;
}

function showOptions(options, callback) {
  options.forEach(option => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "modal-option";
    button.textContent = option;

    button.addEventListener("click", () => {
      callback(option);
    });

    modalOptions.append(button);
  });
}

// ==========================================
// LOG AN ISSUE
// ==========================================

function handleIssueChoice(issue) {
  currentRecord = {
    issue: issue,
    efforts: [],
    solved: false
  };

  records.push(currentRecord);

  saveRecords();
  render();
  closeModal();
}

// ==========================================
// LOG AN EFFORT
// ==========================================

function handleEffortChoice(effort) {
  pendingEffort = effort;

  // Close the effort popup and open the rating popup
  openModal("rating");
}

function handleRatingChoice(answer) {
  if (!currentRecord || !pendingEffort) return;

  currentRecord.efforts.push({
    name: pendingEffort,
    helpful: answer === "Yes"
  });

  saveRecords();
  render();
  closeModal();
}

// ==========================================
// MAIN BUTTON
// ==========================================

mainButton.addEventListener("click", () => {
  const activeRecord = getActiveRecord();

  if (activeRecord) {
    currentRecord = activeRecord;
    openModal("effort");
  } else {
    openModal("issue");
  }
});

// ==========================================
// MARK AS SOLVED
// ==========================================

solveButton.addEventListener("click", () => {
  const activeRecord = getActiveRecord();

  if (!activeRecord) return;

  activeRecord.solved = true;

  currentRecord = null;

  saveRecords();
  render();
});

// ==========================================
// CLOSE POPUP
// ==========================================

closeModalButton.addEventListener("click", closeModal);

modal.addEventListener("click", event => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !modal.hasAttribute("hidden")) {
    closeModal();
  }
});

// ==========================================
// START APP
// ==========================================

render();
