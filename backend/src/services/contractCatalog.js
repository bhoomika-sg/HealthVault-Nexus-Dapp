import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function getContractCatalog() {
  const target = path.resolve(__dirname, "../data/contracts/healthvault-nexus.json");
  return JSON.parse(fs.readFileSync(target, "utf8"));
}
