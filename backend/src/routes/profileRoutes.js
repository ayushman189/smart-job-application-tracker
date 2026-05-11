import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: path.join(__dirname, "../../uploads"),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "-");
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Resume must be a PDF or Word document"));
    }
    cb(null, true);
  }
});

router.get("/", (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});

router.put("/", async (req, res, next) => {
  try {
    const { name, preferredRole } = req.body;
    if (name !== undefined) req.user.name = name;
    if (preferredRole !== undefined) req.user.preferredRole = preferredRole;
    await req.user.save();
    res.json({ user: req.user.toSafeObject() });
  } catch (error) {
    next(error);
  }
});

router.post("/resume", upload.single("resume"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Resume file is required" });
    req.user.resumeUrl = `/uploads/${req.file.filename}`;
    await req.user.save();
    res.json({ user: req.user.toSafeObject() });
  } catch (error) {
    next(error);
  }
});

export default router;
