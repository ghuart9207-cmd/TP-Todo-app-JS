const fs = require("fs/promises");
const path = require("path");

const TODOS_FILE = path.join(__dirname, "..", "data", "todos.json");

async function ensureDataFile() {
  try {
    await fs.access(TODOS_FILE);
  } catch {
    await fs.mkdir(path.dirname(TODOS_FILE), { recursive: true });
    await fs.writeFile(TODOS_FILE, "[]", "utf8");
  }
}

async function readTodos() {
  await ensureDataFile();
  const raw = await fs.readFile(TODOS_FILE, "utf8");

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeTodos(todos) {
  await ensureDataFile();
  await fs.writeFile(TODOS_FILE, JSON.stringify(todos, null, 2), "utf8");
}

module.exports = {
  readTodos,
  writeTodos,
};
