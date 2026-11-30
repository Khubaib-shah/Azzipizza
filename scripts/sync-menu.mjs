import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outPath = path.join(rootDir, "src", "shared", "data", "menuSnapshot.json");

const apiBase =
  process.env.VITE_API_BASE_URL_PRO_SOCKECT ||
  "https://azzi-pizza-backend.onrender.com";

const url = `${apiBase.replace(/\/$/, "")}/api/menu`;

async function syncMenu() {
  console.log(`Fetching menu from ${url} ...`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("Received empty or invalid menu payload");
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  console.log(`Saved ${data.length} menu items to ${outPath}`);
}

syncMenu().catch((err) => {
  console.error("Failed to sync menu:", err.message);
  process.exit(1);
});
