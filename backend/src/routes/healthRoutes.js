import { Router } from "express";
import multer from "multer";
import { demoArchives, demoAuditTrail, demoParticipants } from "../data/demoData.js";
import { uploadBufferToWeb3Storage } from "../services/ipfsService.js";
import { getContractCatalog } from "../services/contractCatalog.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get("/status", (_req, res) => {
  res.json({
    app: "HealthVault Nexus API",
    ok: true,
    time: new Date().toISOString()
  });
});

router.get("/contract", (_req, res) => {
  res.json(getContractCatalog());
});

router.get("/participants", (_req, res) => {
  res.json(demoParticipants);
});

router.get("/archives", (req, res) => {
  const wallet = String(req.query.wallet || "").toLowerCase();
  const results = wallet
    ? demoArchives.filter((archive) => archive.memberWallet.toLowerCase() === wallet)
    : demoArchives;
  res.json(results);
});

router.get("/trace-ledger/:wallet", (req, res) => {
  const wallet = req.params.wallet.toLowerCase();
  const results = demoAuditTrail.filter(
    (entry) => entry.actor.toLowerCase() === wallet || entry.subject.toLowerCase() === wallet
  );
  res.json(results);
});

router.post("/upload", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "A file is required." });
    }

    const uploaded = await uploadBufferToWeb3Storage(req.file.buffer, req.file.originalname, req.file.mimetype);
    return res.status(201).json(uploaded);
  } catch (error) {
    return next(error);
  }
});

export default router;

