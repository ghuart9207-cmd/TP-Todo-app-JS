const API_BASE_URL = "http://localhost:3000/api";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const errorNode = document.getElementById("error");

function showError(message) {
  errorNode.textContent = message || "";
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new Error(data?.message || "Une erreur est survenue.");
  }

  return data;
}

function createTodoItem(todo) {
  const li = document.createElement("li");
  li.className = "todo-item";
  li.dataset.id = todo.id;

  const left = document.createElement("div");
  left.className = "todo-left";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;

  const span = document.createElement("span");
  span.textContent = todo.title;
  if (todo.completed) {
    span.classList.add("done");
  }

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  const editButton = document.createElement("button");
  editButton.textContent = "Modifier";
  editButton.className = "secondary";

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Supprimer";
  deleteButton.className = "danger";

  checkbox.addEventListener("change", async () => {
    try {
      showError("");
      await request(`/todos/${todo.id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: checkbox.checked }),
      });
      await loadTodos();
    } catch (error) {
      showError(error.message);
      checkbox.checked = !checkbox.checked;
    }
  });

  editButton.addEventListener("click", async () => {
    const newTitle = window.prompt("Nouveau titre :", todo.title);
    if (newTitle === null) {
      return;
    }

    try {
      showError("");
      await request(`/todos/${todo.id}`, {
        method: "PUT",
        body: JSON.stringify({ title: newTitle }),
      });
      await loadTodos();
    } catch (error) {
      showError(error.message);
    }
  });

  deleteButton.addEventListener("click", async () => {
    try {
      showError("");
      await request(`/todos/${todo.id}`, { method: "DELETE" });
      await loadTodos();
    } catch (error) {
      showError(error.message);
    }
  });

  left.appendChild(checkbox);
  left.appendChild(span);

  actions.appendChild(editButton);
  actions.appendChild(deleteButton);

  li.appendChild(left);
  li.appendChild(actions);

  return li;
}

async function loadTodos() {
  try {
    showError("");
    const todos = await request("/todos");
    list.innerHTML = "";

    if (!todos.length) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "Aucune tache pour le moment.";
      list.appendChild(empty);
      return;
    }

    todos.forEach((todo) => {
      list.appendChild(createTodoItem(todo));
    });
  } catch (error) {
    showError(error.message);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = input.value.trim();
  if (!title) {
    showError("Merci de saisir une tache.");
    return;
  }

  try {
    showError("");
    await request("/todos", {
      method: "POST",
      body: JSON.stringify({ title }),
    });

    input.value = "";
    await loadTodos();
  } catch (error) {
    showError(error.message);
  }
});

loadTodos();
