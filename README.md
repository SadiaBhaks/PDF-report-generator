# PDF report generator

FlyRank Internship · Backend Track · Week 4 · Assignment A8

Queries a small SQLite database with SQL, renders the results into a real
PDF report with Playwright + headless Chromium, and serves the finished
file from an Express API by link.

## What this is

A **bookstore report**: total books, average price, top 5 most expensive
books, and a breakdown of books per star rating — rendered as a multi-page
PDF, generated on demand, and downloaded by link.

## Dataset

**Option B — the bookstore.** `books.json` holds 60 book records shaped
like the ones scraped from books.toscrape.com in A9 (`title`, `price`,
`rating`, `url`).

## How to run

```bash
npm install
npx playwright install chromium   # downloads headless Chromium (~1 min, free)

npm run seed                      # seeds report.db from books.json
npm start                         # starts the API on http://localhost:3000
```

In another terminal:

```bash
curl -i http://localhost:3000/health

# generate a report (takes a few seconds — the pipeline runs inline)
time curl -i -X POST http://localhost:3000/reports

# download it
curl -o my-report.pdf http://localhost:3000/reports/1/file
```

## Aggregation SQL

```sql
-- total books
SELECT COUNT(*) AS totalBooks FROM books;

-- average price
SELECT AVG(price) AS averagePrice FROM books;

-- top 5 most expensive books
SELECT title, price, rating, url
FROM books
ORDER BY price DESC
LIMIT 5;

-- books per star rating
SELECT rating, COUNT(*) AS count
FROM books
GROUP BY rating
ORDER BY rating DESC;
```

## Download proof

```
$ time curl -i -X POST http://localhost:3000/reports
HTTP/1.1 201 Created
{"id":1,"file":"/reports/1/file"}
real  0m2.841s

$ curl -o my-report.pdf http://localhost:3000/reports/1/file
$ file my-report.pdf
my-report.pdf: PDF document, version 1.4
```

*(Paste your own terminal output here after running it locally, plus a
screenshot of page 1 of the generated PDF below.)*

**Screenshot of page 1:** _add here_

## Stage 4 — when would this leave the request?

Right now `POST /reports` runs query → render → save inline, and the
client waits a few seconds for one PDF from 60 rows. That's fine for one
user clicking one button. I'd move this into a background job (the A7
pattern) once either the report gets big enough that the wait crosses a
few seconds reliably, or multiple users could trigger generation at the
same time and start queueing behind each other's Chromium processes.

## Stage 5 — the idempotency check

The once-per-day check in `POST /reports` protects against a user
double-clicking "Generate report" (or a flaky client retrying a slow
request) and ending up with two PDFs — and two rows — for data that
hasn't changed. A real-world example: an e-commerce backend that emails
a shipping confirmation on every "place order" request — without an
idempotency check, a retried request (say, from a dropped connection)
sends the customer the same confirmation email twice, which looks like a
bug even though the order itself was only placed once.

## API

| Method | Path                 | Description                                      |
|--------|----------------------|---------------------------------------------------|
| GET    | `/health`            | `{ "status": "ok" }`                              |
| POST   | `/reports`           | Generates (or reuses today's) report → `201`/`200`|
| GET    | `/reports/:id`       | Report metadata, or `404`                         |
| GET    | `/reports/:id/file`  | Streams the PDF from disk                         |
| GET    | `/reports`           | Lists all generated reports (extra)               |

`POST /reports` accepts an optional JSON body `{ "force": true }` to skip
the once-per-day reuse check and generate a fresh report anyway.

## Notes

- `reports/` and `report.db` are gitignored — generated artifacts and the
  database aren't source, `books.json` + the seed script are their recipe.
- Built with Node's built-in `node:sqlite` module (Node 22+), so there's
  no separate SQLite driver to install.
