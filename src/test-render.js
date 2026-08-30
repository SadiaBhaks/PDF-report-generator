import path from "node:path";
import { fileURLToPath } from "node:url";
import { getReportData } from "./report-data.js";
import { buildReportHtml } from "./render.js";
import { renderPdf } from "./pdf.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputPath = path.join(__dirname, "..", "reports", "test.pdf");

const data = getReportData();
const html = buildReportHtml(data);
await renderPdf(html, outputPath);
console.log(`Wrote ${outputPath}`);
