const form = document.getElementById("assignment-form");
const list = document.getElementById("assignment-list");
const filter = document.getElementById("filter");

// Load from LocalStorage
let assignments = JSON.parse(localStorage.getItem("assignments")) || [];

// Ensure all assignments have IDs (fix old data)
assignments = assignments.map(a => {
  if (!a.id) {
    return { ...a, id: Date.now() + Math.random() };
  }
  return a;
});

// Save to LocalStorage
function saveToLocalStorage() {
  localStorage.setItem("assignments", JSON.stringify(assignments));
}

// Format date nicely
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

// Render function
function renderAssignments() {
  list.innerHTML = "";

  // Filter
  let filtered = assignments.filter(a => {
    return filter.value === "All" || a.status === filter.value;
  });

  // Sort by due date (soonest first)
  filtered.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  filtered.forEach((assignment) => {
    const li = document.createElement("li");
    li.classList.add("assignment-item");

    // Overdue logic
    const today = new Date().toISOString().split("T")[0];
    if (assignment.status === "Pending" && assignment.dueDate < today) {
      li.classList.add("overdue");
    }

    // LEFT SIDE (info)
    const infoDiv = document.createElement("div");
    infoDiv.classList.add("assignment-info");

    // Title
    const title = document.createElement("span");
    title.textContent = assignment.title;

    if (assignment.status === "Completed") {
      title.classList.add("completed");
    }

    // Type
    const type = document.createElement("span");
    type.textContent = assignment.type;
    type.classList.add("assignment-type");

    // Due date
    const due = document.createElement("span");
    due.textContent = `Due: ${formatDate(assignment.dueDate)}`;
    due.classList.add("assignment-due");

    infoDiv.appendChild(title);
    infoDiv.appendChild(type);
    infoDiv.appendChild(due);

    // RIGHT SIDE (buttons container)
    const buttonContainer = document.createElement("div");

    // Complete / Undo button
    const toggleBtn = document.createElement("button");

    if (assignment.status === "Pending") {
      toggleBtn.textContent = "Mark Complete";
      toggleBtn.classList.add("complete-btn");
    } else {
      toggleBtn.textContent = "Undo";
      toggleBtn.classList.add("complete-btn", "undo");
    }

    toggleBtn.addEventListener("click", () => {
      const original = assignments.find(a => a.id === assignment.id);

      original.status =
        original.status === "Pending"
          ? "Completed"
          : "Pending";

      saveToLocalStorage();
      renderAssignments();
    });

    // ⭐ DELETE BUTTON
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.classList.add("delete-btn");

    deleteBtn.addEventListener("click", () => {
      assignments = assignments.filter(a => a.id !== assignment.id);

      saveToLocalStorage();
      renderAssignments();
    });

    // Add buttons to container
    buttonContainer.appendChild(toggleBtn);
    buttonContainer.appendChild(deleteBtn);

    li.appendChild(infoDiv);
    li.appendChild(buttonContainer);

    list.appendChild(li);
  });
}

// Add assignment
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("title").value;
  const status = document.getElementById("status").value;
  const type = document.getElementById("type").value;
  const dueDate = document.getElementById("due-date").value;

  assignments.push({
    id: Date.now(),
    title,
    status,
    type,
    dueDate
  });

  saveToLocalStorage();

  form.reset();
  renderAssignments();
});

// Filter change
filter.addEventListener("change", renderAssignments);

// Initial render
renderAssignments();