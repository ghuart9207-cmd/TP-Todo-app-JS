const express = require("express");
const cors = require("cors");
const { readTodos, writeTodos } = require("./todoStore");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/api/todos", async (req, res, next) => {
  try {
    const todos = await readTodos();
    res.json(todos);
  } catch (error) {
    next(error);
  }
});

app.post("/api/todos", async (req, res, next) => {
  try {
    const title = normalizeText(req.body?.title);

    if (!title) {
      return res.status(400).json({ message: "Le champ title est obligatoire." });
    }

    const todos = await readTodos();
    const newTodo = {
      id: Date.now().toString(),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    todos.push(newTodo);
    await writeTodos(todos);

    return res.status(201).json(newTodo);
  } catch (error) {
    return next(error);
  }
});

app.put("/api/todos/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const title = req.body?.title;
    const completed = req.body?.completed;

    const todos = await readTodos();
    const index = todos.findIndex((todo) => todo.id === id);

    if (index === -1) {
      return res.status(404).json({ message: "Tache introuvable." });
    }

    if (title !== undefined) {
      const normalizedTitle = normalizeText(title);
      if (!normalizedTitle) {
        return res.status(400).json({ message: "Le champ title ne peut pas etre vide." });
      }
      todos[index].title = normalizedTitle;
    }

    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        return res.status(400).json({ message: "Le champ completed doit etre un booleen." });
      }
      todos[index].completed = completed;
    }

    await writeTodos(todos);
    return res.json(todos[index]);
  } catch (error) {
    return next(error);
  }
});

app.delete("/api/todos/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const todos = await readTodos();
    const index = todos.findIndex((todo) => todo.id === id);

    if (index === -1) {
      return res.status(404).json({ message: "Tache introuvable." });
    }

    const [deleted] = todos.splice(index, 1);
    await writeTodos(todos);

    return res.json(deleted);
  } catch (error) {
    return next(error);
  }
});

app.use((req, res) => {
  res.status(404).json({ message: "Route non trouvee." });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: "Erreur interne du serveur." });
});

app.listen(PORT, () => {
  console.log(`Backend demarre sur http://localhost:${PORT}`);
});
