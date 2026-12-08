// Refreshes src/models.json from the live GetCliModelConfigs catalog.
// Run: node scripts/update-models.js && node scripts/gen-settings.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadApiKey } from "../src/config.js";
import { fetchModels } from "../src/models.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const out = path.join(root, "src", "models.json");
const models = await fetchModels(loadApiKey());
fs.writeFileSync(out, JSON.stringify(models, null, 2) + "\n");

// Keep the snapshot provenance comment in src/models.js truthful.
const today = new Date().toISOString().slice(0, 10);
const modelsJs = path.join(root, "src", "models.js");
const src = fs.readFileSync(modelsJs, "utf8");
const stamped = src.replace(
  /falling back to a bundled snapshot from \d{4}-\d{2}-\d{2}/,
  `falling back to a bundled snapshot from ${today}`
);
if (stamped !== src) fs.writeFileSync(modelsJs, stamped);

console.log(`wrote ${out} (${models.length} live models)`);
