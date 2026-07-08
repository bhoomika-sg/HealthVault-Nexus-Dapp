export const demoArchives = [
  {
    archiveId: "demo-1",
    memberWallet: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    title: "Metabolic Vitality Snapshot",
    archiveType: "Lab Result",
    uploadedBy: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    cid: "bafybeibloodinsightdemo001",
    notes: "Fasting glucose, HDL, LDL, and triglyceride interpretation summary."
  },
  {
    archiveId: "demo-2",
    memberWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    title: "Neuro Focus Consultation",
    archiveType: "Consultation Note",
    uploadedBy: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    cid: "bafybeineurofocusdemo002",
    notes: "Initial headache review and recommended imaging workflow."
  }
];

export const demoParticipants = [
  {
    wallet: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    role: "Member",
    name: "Aisha Raman",
    status: "active",
    metadataURI: "ipfs://member-aisha-profile"
  },
  {
    wallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    role: "Member",
    name: "Neel Kapoor",
    status: "active",
    metadataURI: "ipfs://member-neel-profile"
  },
  {
    wallet: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    role: "Practitioner",
    name: "Dr. Ira Sen",
    status: "approved",
    metadataURI: "ipfs://practitioner-ira"
  },
  {
    wallet: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    role: "Practitioner",
    name: "Dr. Rohan Mehta",
    status: "approved",
    metadataURI: "ipfs://practitioner-rohan"
  }
];

export const demoAuditTrail = [
  {
    auditId: 1,
    actor: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    subject: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    action: "ACCESS_GRANTED",
    targetId: 1,
    createdAt: 1713206100
  },
  {
    auditId: 2,
    actor: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    subject: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    action: "ARCHIVE_ADDED",
    targetId: 3,
    createdAt: 1713207900
  }
];

