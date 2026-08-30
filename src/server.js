import express from "express";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { getDb } from "./db.js";
import { getReportData } from "./report-data.js";
import { buildReportHtml } from "./render.js";
import { renderPdf } from "./pdf.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPORTS_DIR = path.join(__dirname, "..", "reports");
fs.mkdirSync(REPORTS_DIR, { recursive: true });

const app = express();
app.use(express.json());

// Stage 0: prove the server is alive
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Stage 4: generate a report, store it, hand back a link
app.post("/reports", async (req, res) => {
  try {
    const db = getDb();

    // The whole pipeline, right here in the request. No background job.
    const data = getReportData();
    const html = buildReportHtml(data);

    const insert = db.prepare(
      "INSERT INTO reports (path, created_at) VALUES (?, ?)"
    );
    // Insert first to get an id, then render to a filename that uses it.
    const createdAt = new Date().toISOString();
    const info = insert.run("", createdAt);
    const id = info.lastInsertRowid;

    const filePath = path.join(REPORTS_DIR, `${id}.pdf`);
    await renderPdf(html, filePath);

    db.prepare("UPDATE reports SET path = ? WHERE id = ?").run(filePath, id);

    res.status(201).json({ id, file: `/reports/${id}/file` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate report" });
  }
});

// Stage 4: report metadata by id
app.get("/reports/:id", (req, res) => {
  const db = getDb();
  const report = db
    .prepare("SELECT id, path, created_at FROM reports WHERE id = ?")
    .get(req.params.id);

  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  res.json({
    id: report.id,
    created_at: report.created_at,
    file: `/reports/${report.id}/file`,
  });
});

// Stage 4: serve the file itself — the only endpoint that moves megabytes
app.get("/reports/:id/file", (req, res) => {
  const db = getDb();
  const report = db
    .prepare("SELECT id, path FROM reports WHERE id = ?")
    .get(req.params.id);

  if (!report || !report.path || !fs.existsSync(report.path)) {
    return res.status(404).json({ error: "Report not found" });
  }

  res.sendFile(report.path);
});

const PORT = process.env.PORT || 3000;

if (import.meta.url === `file://${process.argv[1]}`) {
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

export default app;
