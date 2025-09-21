import { crawl } from "./crawler.js";
import config from "./config.js";
import fs from "fs";

(async () => {
  const results = await crawl(config.startUrl);
  fs.writeFileSync("./data/results.json", JSON.stringify(results, null, 2));
  console.log("Crawl finished. Results saved in data/results.json");
})();
