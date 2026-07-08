const hre = require("hardhat");

async function main() {
  const [controller, memberA, memberB, practitionerA, practitionerB] = await hre.ethers.getSigners();
  const deployment = require("../frontend/src/lib/contracts/healthvault-nexus.json");
  const contract = await hre.ethers.getContractAt("HealthVaultNexus", deployment.address);

  console.log("Seeding HealthVault Nexus demo data...");

  await (await contract.connect(memberA).onboardMember("Aisha Raman", "ipfs://member-aisha-profile")).wait();
  await (await contract.connect(memberB).onboardMember("Neel Kapoor", "ipfs://member-neel-profile")).wait();

  await (await contract.connect(practitionerA).registerPractitioner("Dr. Ira Sen", "Cardiology", "ipfs://practitioner-ira")).wait();
  await (await contract.connect(practitionerB).registerPractitioner("Dr. Rohan Mehta", "Neurology", "ipfs://practitioner-rohan")).wait();

  await (await contract.connect(controller).approvePractitioner(practitionerA.address, true)).wait();
  await (await contract.connect(controller).approvePractitioner(practitionerB.address, true)).wait();

  await (await contract.connect(practitionerA).requestAccess(memberA.address, "Quarterly cardiac review")).wait();
  await (await contract.connect(memberA).respondToAccessRequest(1, true)).wait();

  await (await contract.connect(practitionerA).addHealthArchive(
    memberA.address,
    "bafybeigdyrztk6demoaishareport",
    "Cardiac Function Summary",
    "Diagnostic Note"
  )).wait();

  await (await contract.connect(memberA).addHealthArchive(
    memberA.address,
    "bafybeifpmockbloodpanelaisha",
    "Annual Blood Insight Panel",
    "Lab Result"
  )).wait();

  await (await contract.connect(practitionerB).requestAccess(memberB.address, "Neurology consultation intake")).wait();
  await (await contract.connect(memberB).respondToAccessRequest(2, true)).wait();

  await (await contract.connect(practitionerB).addHealthArchive(
    memberB.address,
    "bafybeibneeldemomriarchive",
    "MRI Interpretation Brief",
    "Imaging Review"
  )).wait();

  console.log("Seed complete.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

