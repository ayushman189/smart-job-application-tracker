import express from "express";
import { protect } from "../middleware/auth.js";
import Activity from "../models/Activity.js";
import Application from "../models/Application.js";
import { logActivity } from "../utils/activity.js";
import { applicationsToCsv } from "../utils/csv.js";

const router = express.Router();
router.use(protect);

const buildFilters = (query, userId) => {
  const filters = { user: userId };

  if (query.status) filters.status = query.status;
  if (query.source) filters.source = query.source;
  if (query.favorite === "true") filters.favorite = true;
  if (query.search) {
    filters.$or = [
      { companyName: new RegExp(query.search, "i") },
      { jobRole: new RegExp(query.search, "i") }
    ];
  }

  return filters;
};

router.get("/", async (req, res, next) => {
  try {
    const filters = buildFilters(req.query, req.user._id);
    const sort = req.query.sort === "oldest" ? { applicationDate: 1 } : { applicationDate: -1 };
    const applications = await Application.find(filters).sort(sort);
    res.json({ applications });
  } catch (error) {
    next(error);
  }
});

router.get("/export", async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.user._id }).sort({ applicationDate: -1 });
    const csv = applicationsToCsv(applications);

    res.header("Content-Type", "text/csv");
    res.attachment("smart-job-applications.csv");
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

router.get("/reminders", async (req, res, next) => {
  try {
    const now = new Date();
    const inSevenDays = new Date(now);
    inSevenDays.setDate(now.getDate() + 7);

    const interviews = await Application.find({
      user: req.user._id,
      status: "Interview",
      interviewDate: { $gte: now, $lte: inSevenDays }
    }).sort({ interviewDate: 1 });

    const deadlines = await Application.find({
      user: req.user._id,
      deadline: { $gte: now, $lte: inSevenDays },
      status: { $nin: ["Rejected", "Offer"] }
    }).sort({ deadline: 1 });

    res.json({ interviews, deadlines });
  } catch (error) {
    next(error);
  }
});

router.get("/activity/recent", async (req, res, next) => {
  try {
    const activities = await Activity.find({ user: req.user._id })
      .populate("application", "companyName jobRole status")
      .sort({ createdAt: -1 })
      .limit(8);

    res.json({ activities });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const application = await Application.create({
      ...req.body,
      user: req.user._id
    });

    await logActivity({
      user: req.user._id,
      application: application._id,
      action: "created",
      details: `Added ${application.jobRole} at ${application.companyName}`
    });

    res.status(201).json({ application });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!application) return res.status(404).json({ message: "Application not found" });
    res.json({ application });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const before = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!before) return res.status(404).json({ message: "Application not found" });

    Object.assign(before, req.body);
    const application = await before.save();

    await logActivity({
      user: req.user._id,
      application: application._id,
      action: "updated",
      details: `Updated ${application.companyName} to ${application.status}`
    });

    res.json({ application });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const application = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!application) return res.status(404).json({ message: "Application not found" });

    await logActivity({
      user: req.user._id,
      action: "deleted",
      details: `Deleted ${application.jobRole} at ${application.companyName}`
    });

    res.json({ message: "Application deleted" });
  } catch (error) {
    next(error);
  }
});

export default router;
