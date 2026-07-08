import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config();

export const env = {
  port: Number(process.env.BACKEND_PORT || 4000),
  allowedOrigin: process.env.BACKEND_ALLOWED_ORIGIN || "http://localhost:5173",
  web3StorageToken: process.env.WEB3_STORAGE_TOKEN || "",
  ipfsGateway: process.env.LOCAL_IPFS_GATEWAY || "https://w3s.link/ipfs/"
};
