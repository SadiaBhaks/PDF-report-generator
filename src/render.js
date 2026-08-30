/**
 * Builds the report's HTML from the aggregated data.
 * Print CSS below handles the page-break trap: `break-inside: avoid`
 * keeps rows whole, and <thead> repeats the header on every page.
 */
export function buildReportHtml(data) {
  const today = new Date().toISOString().slice(0, 10);

  const topRows = data.topExpensive
    .map(
      (b) => `
      <tr>
        <td>${escapeHtml(b.title)}</td>
        <td>$${b.price.toFixed(2)}</td>
        <td>${b.rating}★</td>
      </tr>`
    )
    .join("");

  const ratingRows = data.byRating
    .map(
      (r) => `
      <tr>
        <td>${r.rating}★</td>
        <td>${r.count}</td>
      </tr>`
    )
    .join("");

  const allRows = data.allBooks
    .map(
      (b) => `
      <tr>
        <td>${escapeHtml(b.title)}</td>
        <td>$${b.price.toFixed(2)}</td>
        <td>${b.rating}★</td>
      </tr>`
    )
    .join("");

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Bookstore Report</title>
<style>
  @page { margin: 24px 28px; }
  body {
    font-family: -apple-system, Helvetica, Arial, sans-serif;
    color: #1a1a1a;
    font-size: 12px;
  }
  h1 { font-size: 22px; margin-bottom: 2px; }
  .subtitle { color: #666; margin-top: 0; margin-bottom: 20px; }
  .totals {
    display: flex;
    gap: 24px;
    margin-bottom: 24px;
  }
  .stat {
    border: 1px solid #ddd;
    border-radius: 6px;
    padding: 10px 16px;
  }
  .stat .label { font-size: 10px; color: #888; text-transform: uppercase; letter-spacing: 0.04em; }
  .stat .value { font-size: 20px; font-weight: 700; }
  h2 { font-size: 15px; margin-top: 28px; margin-bottom: 8px; border-bottom: 2px solid #222; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
  thead { display: table-header-group; } /* repeat header on every printed page */
  th, td { text-align: left; padding: 5px 8px; border-bottom: 1px solid #eee; }
  th { background: #f4f4f4; font-size: 10px; text-transform: uppercase; letter-spacing: 0.03em; color: #555; }
  tr { break-inside: avoid; } /* the page-break fix: never slice a row across pages */
  .footer { margin-top: 20px; font-size: 10px; color: #999; }
</style>
</head>
<body>
  <h1>Bookstore Report</h1>
  <p class="subtitle">Generated ${today}</p>

  <div class="totals">
    <div class="stat">
      <div class="label">Total Books</div>
      <div class="value">${data.totalBooks}</div>
    </div>
    <div class="stat">
      <div class="label">Average Price</div>
      <div class="value">$${data.averagePrice.toFixed(2)}</div>
    </div>
  </div>

  <h2>Top 5 Most Expensive Books</h2>
  <table>
    <thead>
      <tr><th>Title</th><th>Price</th><th>Rating</th></tr>
    </thead>
    <tbody>
      ${topRows}
    </tbody>
  </table>

  <h2>Books per Star Rating</h2>
  <table>
    <thead>
      <tr><th>Rating</th><th>Count</th></tr>
    </thead>
    <tbody>
      ${ratingRows}
    </tbody>
  </table>

  <h2>All Books (${data.allBooks.length})</h2>
  <table>
    <thead>
      <tr><th>Title</th><th>Price</th><th>Rating</th></tr>
    </thead>
    <tbody>
      ${allRows}
    </tbody>
  </table>

  <p class="footer">PDF report generator · FlyRank Internship A8</p>
</body>
</html>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
