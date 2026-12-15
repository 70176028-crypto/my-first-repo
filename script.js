// Smart Study Planner - simple JavaScript for beginners

// Two arrays hold all our data.
var subjects = [];   // example: ["Maths", "Physics"]
var tasks = [];      // each task: { name: "...", subject: "...", deadline: "...", done: false }


// ---------- Saving and loading (LocalStorage) ----------

// Get saved data from the browser when the page opens.
function loadData() {
  var savedSubjects = localStorage.getItem("subjects");
  var savedTasks = localStorage.getItem("tasks");

  if (savedSubjects) {
    subjects = JSON.parse(savedSubjects);   // turn text back into an array
  }
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
  }
}

// Save our arrays in the browser.
function saveData() {
  localStorage.setItem("subjects", JSON.stringify(subjects));   // turn array into text
  localStorage.setItem("tasks", JSON.stringify(tasks));
}


// ---------- Navigation ----------

// Show one page and hide the others.
function showPage(pageName) {
  var pages = ["dashboard", "subjects", "tasks"];

  for (var i = 0; i < pages.length; i++) {
    var page = document.getElementById(pages[i] + "-page");
    if (pages[i] == pageName) {
      page.style.display = "block";
    } else {
      page.style.display = "none";
    }
  }
}


// ---------- Dashboard ----------

function updateDashboard() {
  var completed = 0;

  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].done == true) {
      completed = completed + 1;
    }
  }

  document.getElementById("totalTasks").textContent = tasks.length;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("pendingTasks").textContent = tasks.length - completed;
}


// ---------- Subjects ----------

function addSubject() {
  var input = document.getElementById("subjectInput");
  var message = document.getElementById("subjectMessage");
  var name = input.value.trim();   // trim() removes extra spaces

  message.textContent = "";

  if (name == "") {
    message.textContent = "Please type a subject name.";
    return;
  }

  // Check if the subject already exists.
  for (var i = 0; i < subjects.length; i++) {
    if (subjects[i].toLowerCase() == name.toLowerCase()) {
      message.textContent = "This subject is already added.";
      return;
    }
  }

  subjects.push(name);
  saveData();
  input.value = "";

  showSubjects();
  fillSubjectDropdown();
}

function deleteSubject(index) {
  subjects.splice(index, 1);   // remove 1 item at this position
  saveData();

  showSubjects();
  fillSubjectDropdown();
}

// Draw the list of subjects on the page.
function showSubjects() {
  var list = document.getElementById("subjectList");
  list.innerHTML = "";

  if (subjects.length == 0) {
    var emptyItem = document.createElement("li");
    emptyItem.className = "empty";
    emptyItem.textContent = "No subjects yet. Add your first subject above.";
    list.appendChild(emptyItem);
    return;
  }

  for (var i = 0; i < subjects.length; i++) {
    var item = document.createElement("li");

    var nameText = document.createElement("span");
    nameText.className = "task-name";
    nameText.textContent = subjects[i];

    var deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("onclick", "deleteSubject(" + i + ")");

    item.appendChild(nameText);
    item.appendChild(document.createElement("br"));
    item.appendChild(deleteButton);
    list.appendChild(item);
  }
}

// Fill the subject drop-down in the task form.
function fillSubjectDropdown() {
  var dropdown = document.getElementById("taskSubject");
  dropdown.innerHTML = "";

  if (subjects.length == 0) {
    var emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "Add a subject first";
    dropdown.appendChild(emptyOption);
    return;
  }

  for (var i = 0; i < subjects.length; i++) {
    var option = document.createElement("option");
    option.value = subjects[i];
    option.textContent = subjects[i];
    dropdown.appendChild(option);
  }
}


// ---------- Study Tasks ----------

function addTask() {
  var name = document.getElementById("taskName").value.trim();
  var subject = document.getElementById("taskSubject").value;
  var deadline = document.getElementById("taskDeadline").value;
  var message = document.getElementById("taskMessage");

  message.textContent = "";

  if (name == "") {
    message.textContent = "Please type a task name.";
    return;
  }
  if (subject == "") {
    message.textContent = "Please add a subject first, then select it.";
    return;
  }
  if (deadline == "") {
    message.textContent = "Please choose a deadline.";
    return;
  }

  var newTask = {
    name: name,
    subject: subject,
    deadline: deadline,
    done: false
  };

  tasks.push(newTask);
  saveData();

  document.getElementById("taskName").value = "";
  document.getElementById("taskDeadline").value = "";

  showTasks();
  updateDashboard();
}

function completeTask(index) {
  tasks[index].done = true;
  saveData();

  showTasks();
  updateDashboard();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveData();

  showTasks();
  updateDashboard();
}

// Draw the list of tasks on the page.
function showTasks() {
  var list = document.getElementById("taskList");
  list.innerHTML = "";

  if (tasks.length == 0) {
    var emptyItem = document.createElement("li");
    emptyItem.className = "empty";
    emptyItem.textContent = "No tasks yet. Add your first task above.";
    list.appendChild(emptyItem);
    return;
  }

  for (var i = 0; i < tasks.length; i++) {
    var item = document.createElement("li");
    if (tasks[i].done == true) {
      item.className = "done";
    }

    var nameText = document.createElement("span");
    nameText.className = "task-name";
    nameText.textContent = tasks[i].name;

    var info = document.createElement("p");
    info.className = "task-info";
    var status = "Pending";
    if (tasks[i].done == true) {
      status = "Completed";
    }
    info.textContent = "Subject: " + tasks[i].subject +
                       " | Deadline: " + tasks[i].deadline +
                       " | Status: " + status;

    item.appendChild(nameText);
    item.appendChild(info);

    // Show the "Mark Completed" button only for unfinished tasks.
    if (tasks[i].done == false) {
      var completeButton = document.createElement("button");
      completeButton.textContent = "Mark Completed";
      completeButton.setAttribute("onclick", "completeTask(" + i + ")");
      item.appendChild(completeButton);
    }

    var deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("onclick", "deleteTask(" + i + ")");
    item.appendChild(deleteButton);

    list.appendChild(item);
  }
}


// ---------- Start the app ----------

loadData();
showSubjects();
fillSubjectDropdown();
showTasks();
updateDashboard();
showPage("dashboard");
