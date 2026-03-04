document.addEventListener("DOMContentLoaded", function () {
  var taskInputElement = document.getElementById("taskInput");
  var addTaskButtonElement = document.getElementById("addTaskButton");
  var tasksContainerElement = document.getElementById("tasksContainer");

  var selectAllCheckboxElement = document.getElementById("selectAllCheckbox");
  var deleteCompletedButtonElement = document.getElementById("deleteCompletedButton");

  var tabAllElement = document.getElementById("tabAll");
  var tabActiveElement = document.getElementById("tabActive");
  var tabCompletedElement = document.getElementById("tabCompleted");

  var countAllElement = document.getElementById("countAll");
  var countActiveElement = document.getElementById("countActive");
  var countCompletedElement = document.getElementById("countCompleted");

  var tasks = [];
  var nextTaskIdentifier = 1;
  var activeFilter = "all"; // "all" | "active" | "completed"

  var currentEditingTaskIdentifier = null;

  function createTaskObject(taskText) {
    return {
      identifier: nextTaskIdentifier++,
      text: taskText,
      isCompleted: false
    };
  }

  function addTaskFromInput() {
    if (!taskInputElement) {
      return;
    }

    var taskText = taskInputElement.value;

    // ВАЖНО: текст добавляем как есть, без обрезки и проверки
    var newTask = createTaskObject(taskText);

    // Новые задачи должны быть выше в списке
    tasks.unshift(newTask);

    taskInputElement.value = "";

    renderTasks();
  }

  function getFilteredTasks() {
    if (activeFilter === "active") {
      return tasks.filter(function (task) {
        return task.isCompleted === false;
      });
    }

    if (activeFilter === "completed") {
      return tasks.filter(function (task) {
        return task.isCompleted === true;
      });
    }

    return tasks.slice();
  }

  function updateTaskCounters() {
    var allCount = tasks.length;
    var activeCount = tasks.filter(function (task) {
      return task.isCompleted === false;
    }).length;
    var completedCount = tasks.filter(function (task) {
      return task.isCompleted === true;
    }).length;

    // Используем innerHTML, не textContent
    countAllElement.innerHTML = String(allCount);
    countActiveElement.innerHTML = String(activeCount);
    countCompletedElement.innerHTML = String(completedCount);
  }

  function updateSelectAllCheckboxState() {
    if (tasks.length === 0) {
      selectAllCheckboxElement.checked = false;
      selectAllCheckboxElement.indeterminate = false;
      return;
    }

    var completedCount = tasks.filter(function (task) {
      return task.isCompleted === true;
    }).length;

    if (completedCount === 0) {
      selectAllCheckboxElement.checked = false;
      selectAllCheckboxElement.indeterminate = false;
    } else if (completedCount === tasks.length) {
      selectAllCheckboxElement.checked = true;
      selectAllCheckboxElement.indeterminate = false;
    } else {
      selectAllCheckboxElement.checked = false;
      selectAllCheckboxElement.indeterminate = true;
    }
  }

  function buildTaskHtml(task) {
    var completedClass = task.isCompleted ? " task-item-text-completed" : "";
    var checkboxAttribute = task.isCompleted ? "checked" : "";

    var html =
      '<div class="task-item" data-task-id="' +
      task.identifier +
      '">' +
      '<label class="task-item-checkbox-label">' +
      '<input type="checkbox" class="task-item-checkbox" ' +
      checkboxAttribute +
      ">" +
      "</label>" +
      '<div class="task-item-text-wrapper">' +
      '<span class="task-item-text' +
      completedClass +
      '">' +
      task.text +
      "</span>" +
      "</div>" +
      '<button class="task-item-delete-button">Удалить</button>' +
      "</div>";

    return html;
  }

  function renderTasks() {
    var filteredTasks = getFilteredTasks();

    var htmlParts = [];

    filteredTasks.forEach(function (task) {
      htmlParts.push(buildTaskHtml(task));
    });

    tasksContainerElement.innerHTML = htmlParts.join("");

    updateTaskCounters();
    updateSelectAllCheckboxState();
  }

  function findTaskIndexByIdentifier(taskIdentifier) {
    return tasks.findIndex(function (task) {
      return task.identifier === taskIdentifier;
    });
  }

  function handleTaskCheckboxChange(targetElement) {
    var taskItemElement = targetElement.closest(".task-item");
    if (!taskItemElement) {
      return;
    }

    var identifierValue = Number(taskItemElement.getAttribute("data-task-id"));
    var taskIndex = findTaskIndexByIdentifier(identifierValue);
    if (taskIndex === -1) {
      return;
    }

    tasks[taskIndex].isCompleted = targetElement.checked;

    renderTasks();
  }

  function handleTaskDeleteButtonClick(targetElement) {
    var taskItemElement = targetElement.closest(".task-item");
    if (!taskItemElement) {
      return;
    }

    var identifierValue = Number(taskItemElement.getAttribute("data-task-id"));
    var taskIndex = findTaskIndexByIdentifier(identifierValue);
    if (taskIndex === -1) {
      return;
    }

    tasks.splice(taskIndex, 1);

    if (currentEditingTaskIdentifier === identifierValue) {
      currentEditingTaskIdentifier = null;
    }

    renderTasks();
  }

  function finishTaskEditing(taskIdentifier, newTextValue, shouldRestorePreviousValue) {
    var taskIndex = findTaskIndexByIdentifier(taskIdentifier);
    if (taskIndex === -1) {
      currentEditingTaskIdentifier = null;
      renderTasks();
      return;
    }

    if (!shouldRestorePreviousValue) {
      tasks[taskIndex].text = newTextValue;
    }

    currentEditingTaskIdentifier = null;
    renderTasks();
  }

  function handleTaskTextClick(targetElement) {
    var taskItemElement = targetElement.closest(".task-item");
    if (!taskItemElement) {
      return;
    }

    var identifierValue = Number(taskItemElement.getAttribute("data-task-id"));
    var taskIndex = findTaskIndexByIdentifier(identifierValue);
    if (taskIndex === -1) {
      return;
    }

    if (currentEditingTaskIdentifier !== null && currentEditingTaskIdentifier !== identifierValue) {
      finishTaskEditing(currentEditingTaskIdentifier, "", true);
    }

    currentEditingTaskIdentifier = identifierValue;

    var originalTaskText = tasks[taskIndex].text;

    var textWrapperElement = taskItemElement.querySelector(".task-item-text-wrapper");
    if (!textWrapperElement) {
      return;
    }

    var inputElement = document.createElement("input");
    inputElement.type = "text";
    inputElement.className = "task-text-input";
    inputElement.value = originalTaskText;

    textWrapperElement.innerHTML = "";
    textWrapperElement.appendChild(inputElement);

    inputElement.focus();
    inputElement.setSelectionRange(inputElement.value.length, inputElement.value.length);

    inputElement.addEventListener("keydown", function (keyboardEvent) {
      if (keyboardEvent.key === "Enter") {
        finishTaskEditing(identifierValue, inputElement.value, false);
      } else if (keyboardEvent.key === "Escape") {
        finishTaskEditing(identifierValue, originalTaskText, true);
      }
    });

    inputElement.addEventListener("blur", function () {
      finishTaskEditing(identifierValue, inputElement.value, false);
    });
  }

  function handleTasksContainerClick(event) {
    var targetElement = event.target;

    if (targetElement.classList.contains("task-item-delete-button")) {
      handleTaskDeleteButtonClick(targetElement);
      return;
    }

    if (targetElement.classList.contains("task-item-text")) {
      handleTaskTextClick(targetElement);
      return;
    }
  }

  function handleTasksContainerChange(event) {
    var targetElement = event.target;

    if (targetElement.classList.contains("task-item-checkbox")) {
      handleTaskCheckboxChange(targetElement);
      return;
    }
  }

  function handleSelectAllCheckboxChange() {
    var shouldSetCompleted = selectAllCheckboxElement.checked;

    tasks.forEach(function (task) {
      task.isCompleted = shouldSetCompleted;
    });

    renderTasks();
  }

  function handleDeleteCompletedButtonClick() {
    tasks = tasks.filter(function (task) {
      return task.isCompleted === false;
    });

    currentEditingTaskIdentifier = null;

    renderTasks();
  }

  function setActiveFilter(newFilterValue) {
    activeFilter = newFilterValue;

    tabAllElement.classList.remove("active");
    tabActiveElement.classList.remove("active");
    tabCompletedElement.classList.remove("active");

    if (newFilterValue === "all") {
      tabAllElement.classList.add("active");
    } else if (newFilterValue === "active") {
      tabActiveElement.classList.add("active");
    } else if (newFilterValue === "completed") {
      tabCompletedElement.classList.add("active");
    }

    renderTasks();
  }

  function handleTabButtonClick(event) {
    var targetElement = event.target.closest(".tab-button");
    if (!targetElement) {
      return;
    }

    var filterValue = targetElement.getAttribute("data-filter");
    if (!filterValue) {
      return;
    }

    setActiveFilter(filterValue);
  }

  function handleTaskInputKeyDown(event) {
    if (event.key === "Enter") {
      addTaskFromInput();
    } else if (event.key === "Escape") {
      taskInputElement.value = "";
    }
  }

  if (addTaskButtonElement) {
    addTaskButtonElement.addEventListener("click", addTaskFromInput);
  }

  if (taskInputElement) {
    taskInputElement.addEventListener("keydown", handleTaskInputKeyDown);
  }

  if (tasksContainerElement) {
    tasksContainerElement.addEventListener("click", handleTasksContainerClick);
    tasksContainerElement.addEventListener("change", handleTasksContainerChange);
  }

  if (selectAllCheckboxElement) {
    selectAllCheckboxElement.addEventListener("change", handleSelectAllCheckboxChange);
  }

  if (deleteCompletedButtonElement) {
    deleteCompletedButtonElement.addEventListener("click", handleDeleteCompletedButtonClick);
  }

  if (tabAllElement && tabActiveElement && tabCompletedElement) {
    tabAllElement.addEventListener("click", handleTabButtonClick);
    tabActiveElement.addEventListener("click", handleTabButtonClick);
    tabCompletedElement.addEventListener("click", handleTabButtonClick);
  }

  // Начальное отображение (пустой список)
  renderTasks();
});


