const fs = require("fs");
const path = require("path");

function main() {
  const artifactPath = path.join(__dirname, "..", "artifacts", "contracts", "HealthVaultNexus.sol", "HealthVaultNexus.json");
  const frontendPath = path.join(__dirname, "..", "frontend", "src", "lib", "contracts", "healthvault-nexus.json");
  const backendPath = path.join(__dirname, "..", "backend", "src", "data", "contracts", "healthvault-nexus.json");

  if (!fs.existsSync(artifactPath)) {
    throw new Error("Compile the contracts before syncing ABI data.");
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const existing = fs.existsSync(frontendPath)
    ? JSON.parse(fs.readFileSync(frontendPath, "utf8"))
    : { address: "", network: "unknown" };

  const payload = {
    contractName: artifact.contractName,
    address: existing.address,
    network: existing.network,
    updatedAt: new Date().toISOString(),
    abi: artifact.abi
  };

  for (const target of [frontendPath, backendPath]) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, JSON.stringify(payload, null, 2));
  }

  console.log("Contract ABI synced to frontend and backend.");
}

main();

