import puppeteer from "puppeteer";
import config from "./config.js";
import fs from "fs";
import path from "path";

export async function crawl(url, depth = 0, visited = new Set()) {
  if (depth > config.maxDepth || visited.has(url)) return [];
  visited.add(url);

  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  console.log(`Crawling [Depth ${depth}]: ${url}`);
  await page.goto(url, { waitUntil: "networkidle2" });

  // Lấy tiêu đề để đặt tên file
  const title = await page.title();
  const safeTitle = title.replace(/[\/\\?%*:|"<>]/g, "_");

  // Tạo thư mục pdf nếu chưa có
  const pdfDir = path.resolve("data/pdf");
  if (!fs.existsSync(pdfDir)) {
    fs.mkdirSync(pdfDir, { recursive: true });
  }

  // Xuất PDF
  const pdfPath = path.join(pdfDir, `${safeTitle}.pdf`);
  await page.pdf({ path: pdfPath, format: "A4", printBackground: true });
  console.log(`Saved PDF: ${pdfPath}`);

  // Lấy các link con
  const links = await page.$$eval("a", anchors =>
    anchors.map(a => a.href).filter(href => href.startsWith("http"))
  );

  await browser.close();

  let results = [{ url, title, pdf: pdfPath }];

  // Crawl tiếp các link con
  for (const link of links) {
    if (config.sameDomainOnly && !link.startsWith(config.startUrl)) continue;
    const subResults = await crawl(link, depth + 1, visited);
    results = results.concat(subResults);
  }

  return results;
}
