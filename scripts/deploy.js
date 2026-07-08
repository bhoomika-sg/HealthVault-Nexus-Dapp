const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function writeDeployment(networkName, address, abi) {
  const payload = {
    contractName: "HealthVaultNexus",
    address,
    network: networkName,
    updatedAt: new Date().toISOString(),
    abi
  };

  const targets = [
    path.join(__dirname, "..", "frontend", "src", "lib", "contracts", "healthvault-nexus.json"),
    path.join(__dirname, "..", "backend", "src", "data", "contracts", "healthvault-nexus.json")
  ];

  for (const target of targets) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, JSON.stringify(payload, null, 2));
  }
}

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const Factory = await hre.ethers.getContractFactory("HealthVaultNexus");
  const contract = await Factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  const artifact = await hre.artifacts.readArtifact("HealthVaultNexus");
  await writeDeployment(hre.network.name, address, artifact.abi);

  console.log(`HealthVault Nexus deployed by ${deployer.address}`);
  console.log(`Contract address: ${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

