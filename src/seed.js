import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDb } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BOOKS_PATH = path.join(__dirname, "..", "books.json");

function seed() {
  const db = getDb();
  const books = JSON.parse(fs.readFileSync(BOOKS_PATH, "utf-8"));

  // Delete-then-insert: run this script twice and the row count never doubles.
  db.exec("DELETE FROM books");

  const insert = db.prepare(
    "INSERT INTO books (title, price, rating, url) VALUES (?, ?, ?, ?)"
  );

  for (const book of books) {
    insert.run(book.title, book.price, book.rating, book.url);
  }

  const { count } = db.prepare("SELECT COUNT(*) AS count FROM books").get();
  console.log(`Seeded ${count} books into report.db`);
}

seed();
