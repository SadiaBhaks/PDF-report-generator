import { getDb } from "./db.js";

/**
 * Turns the books table into the four numbers a report actually needs:
 *   - totalBooks: how many books we have
 *   - averagePrice: AVG(price) across all books
 *   - topExpensive: the 5 priciest books
 *   - byRating: how many books fall under each star rating
 */
export function getReportData() {
  const db = getDb();

  const { totalBooks } = db
    .prepare("SELECT COUNT(*) AS totalBooks FROM books")
    .get();

  const { averagePrice } = db
    .prepare("SELECT AVG(price) AS averagePrice FROM books")
    .get();

  const topExpensive = db
    .prepare(
      "SELECT title, price, rating, url FROM books ORDER BY price DESC LIMIT 5"
    )
    .all();

  const byRating = db
    .prepare(
      "SELECT rating, COUNT(*) AS count FROM books GROUP BY rating ORDER BY rating DESC"
    )
    .all();

  const allBooks = db
    .prepare("SELECT title, price, rating, url FROM books ORDER BY title ASC")
    .all();

  return {
    totalBooks,
    averagePrice: Math.round(averagePrice * 100) / 100,
    topExpensive,
    byRating,
    allBooks, // used by Stage 3 for the long table
  };
}
