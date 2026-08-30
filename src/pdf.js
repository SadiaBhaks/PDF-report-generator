import { chromium } from "playwright";

/**
 * Renders an HTML string to a PDF file on disk using headless Chromium.
 * This is the "print" step — we never draw the PDF by hand.
 */
export async function renderPdf(html, outputPath) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.pdf({
      path: outputPath,
      format: "A4",
      printBackground: true,
      margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" },
    });
  } finally {
    await browser.close();
  }
}
