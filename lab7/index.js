const API_URL = "https://69b11abdadac80b427c3fff2.mockapi.io/api/v1/todoItem";
const USER_ID = 18; 

let currentEditId = null;

const todoForm = document.getElementById("todoForm");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const refreshBtn = document.getElementById("refreshBtn");
const todoListEl = document.getElementById("todoList");
const loaderEl = document.getElementById("loader");
const errorBoxEl = document.getElementById("errorBox");

const titleInput = document.getElementById("titleInput");
const descriptionInput = document.getElementById("descriptionInput");
const tagInput = document.getElementById("tagInput");
const deadlineInput = document.getElementById("deadlineInput");
const isDoneInput = document.getElementById("isDoneInput");

function setLoading(isLoading) {
  loaderEl.classList.toggle("hidden", !isLoading);
}

function showError(message) {
  if (!message) {
    errorBoxEl.textContent = "";
    errorBoxEl.classList.add("hidden");
    return;
  }
  errorBoxEl.textContent = message;
  errorBoxEl.classList.remove("hidden");
}

function resetFormState() {
  currentEditId = null;
  todoForm.reset();
  tagInput.value = "навчання";
  formTitle.textContent = "Додати завдання";
  submitBtn.textContent = "Додати запис";
  cancelEditBtn.classList.add("hidden");
}

function startEditing(item) {
  currentEditId = item.id;
  titleInput.value = item.title || "";
  descriptionInput.value = item.description || "";
  tagInput.value = item.tag || "";
  deadlineInput.value = item.deadline ? String(item.deadline).slice(0, 10) : "";
  isDoneInput.checked = Boolean(item.isDone);

  formTitle.textContent = `Редагувати завдання #${item.id}`;
  submitBtn.textContent = "Зберегти зміни";
  cancelEditBtn.classList.remove("hidden");
  titleInput.focus();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderTodos(items) {
  todoListEl.innerHTML = "";

  if (!Array.isArray(items) || items.length === 0) {
    todoListEl.innerHTML = `<div class="card"><p class="todo-card__desc">Записів поки немає.</p></div>`;
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = `todo-card ${item.isDone ? "todo-card--done" : ""}`;
    card.dataset.id = item.id;

    const deadlineText = item.deadline
      ? `Дедлайн: ${String(item.deadline).slice(0, 10)}`
      : "Без дедлайну";

    card.innerHTML = `
      <div class="todo-card__content">
        <h3 class="todo-card__title">${escapeHtml(item.title)}</h3>
        <p class="todo-card__desc">${escapeHtml(item.description || "Без опису")}</p>
        <div class="todo-card__meta">
          <span class="badge">${escapeHtml(item.tag || "загальне")}</span>
          <span>ID: ${escapeHtml(item.id)}</span>
          <span>userId: ${escapeHtml(item.userId ?? USER_ID)}</span>
          <span>${escapeHtml(deadlineText)}</span>
          <span>${item.isDone ? "Виконано" : "В роботі"}</span>
        </div>
      </div>
      <div class="todo-card__actions">
        <button type="button" class="btn btn--ghost edit-btn" aria-label="Редагувати">
          <svg class="icon-svg"><use href="#icon-edit"></use></svg>
          <span>Редагувати</span>
        </button>
        <button type="button" class="btn btn--danger delete-btn" aria-label="Видалити">
          <svg class="icon-svg"><use href="#icon-delete"></use></svg>
          <span>Видалити</span>
        </button>
      </div>
    `;

    card.querySelector(".edit-btn").addEventListener("click", () => startEditing(item));
    card.querySelector(".delete-btn").addEventListener("click", () => deleteTask(item.id, card));

    todoListEl.appendChild(card);
  });
}

// GET — завантаження списку завдань
async function fetchTodos() {
  showError("");
  setLoading(true);
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Помилка завантаження списку (HTTP ${response.status})`);
    }
    const data = await response.json();
    renderTodos(data);
  } catch (error) {
    console.error("Помилка fetchTodos:", error);
    showError(`Не вдалося завантажити завдання: ${error.message}`);
  } finally {
    setLoading(false);
  }
}

// POST — створення нового запису
async function createTask(taskData) {
  const payload = {
    ...taskData,
    userId: USER_ID,
    createdAt: new Date().toISOString().slice(0, 10)
  };

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Помилка створення запису (HTTP ${response.status})`);
  }

  const created = await response.json();
  console.log("Створено запис:", created);
  resetFormState();
  await fetchTodos();
}

// Завдання 2: PUT — збереження відредагованих даних на сервері
async function updateTask(taskId, taskData) {
  try {
    const response = await fetch(`${API_URL}/${taskId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(taskData)
    });

    if (!response.ok) {
      throw new Error(`Помилка оновлення запису (HTTP ${response.status})`);
    }

    const updated = await response.json();
    console.log("Оновлено запис:", updated);
    resetFormState();
    await fetchTodos();
  } catch (error) {
    console.error("Помилка updateTask:", error);
    showError(`Не вдалося оновити запис: ${error.message}`);
  }
}

// Завдання 1: DELETE — видалення запису із сервера та картки зі сторінки
async function deleteTask(taskId, cardElement) {
  showError("");
  try {
    const response = await fetch(`${API_URL}/${taskId}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      throw new Error(`Помилка видалення запису (HTTP ${response.status})`);
    }

    if (cardElement) {
      cardElement.remove();
    }
    console.log(`Запис #${taskId} видалено`);
  } catch (error) {
    console.error("Помилка deleteTask:", error);
    showError(`Не вдалося видалити запис: ${error.message}`);
  }
}

todoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("");

  const taskData = {
    userId: USER_ID,
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    tag: tagInput.value.trim() || "загальне",
    deadline: deadlineInput.value || null,
    isDone: isDoneInput.checked
  };

  if (!taskData.title) {
    showError("Введіть назву завдання.");
    return;
  }

  submitBtn.disabled = true;
  try {
    if (currentEditId !== null) {
      await updateTask(currentEditId, taskData);
    } else {
      await createTask(taskData);
    }
  } catch (error) {
    console.error("Помилка збереження форми:", error);
    showError(error.message);
  } finally {
    submitBtn.disabled = false;
  }
});

cancelEditBtn.addEventListener("click", resetFormState);
refreshBtn.addEventListener("click", fetchTodos);

fetchTodos();