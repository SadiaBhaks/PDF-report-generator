import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "..", "report.db");

let db;

export function getDb() {
  if (db) return db;
  db = new DatabaseSync(DB_PATH);

  // books: the dataset we report on (Stage 1, Option B)
  db.exec(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      price REAL NOT NULL,
      rating INTEGER NOT NULL,
      url TEXT NOT NULL
    )
  `);

  // reports: bookkeeping for every generated PDF (Stage 4)
  db.exec(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      path TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  return db;
}
