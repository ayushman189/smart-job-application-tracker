import express from "express";
import { protect } from "../middleware/auth.js";
import Application from "../models/Application.js";

const router = express.Router();
router.use(protect);

const monthLabel = (date) =>
  new Date(date).toLocaleString("en", {
    month: "short",
    year: "numeric"
  });

router.get("/", async (req, res, next) => {
  try {
    const applications = await Application.find({ user: req.user._id }).sort({ applicationDate: 1 });
    const total = applications.length || 1;

    const stats = {
      totalApplications: applications.length,
      applied: applications.filter((item) => item.status === "Applied").length,
      interviews: applications.filter((item) => item.status === "Interview").length,
      rejected: applications.filter((item) => item.status === "Rejected").length,
      offers: applications.filter((item) => item.status === "Offer").length,
      oa: applications.filter((item) => item.status === "OA").length
    };

    const rates = {
      rejectionRate: Math.round((stats.rejected / total) * 100),
      offerRate: Math.round((stats.offers / total) * 100),
      interviewRate: Math.round((stats.interviews / total) * 100)
    };

    const byMonth = new Map();
    const roleCounts = new Map();
    const sourceStats = new Map();

    applications.forEach((application) => {
      const month = monthLabel(application.applicationDate);
      const existingMonth = byMonth.get(month) || {
        month,
        applications: 0,
        interviews: 0,
        offers: 0,
        rejected: 0
      };
      existingMonth.applications += 1;
      if (application.status === "Interview") existingMonth.interviews += 1;
      if (application.status === "Offer") existingMonth.offers += 1;
      if (application.status === "Rejected") existingMonth.rejected += 1;
      byMonth.set(month, existingMonth);

      roleCounts.set(application.jobRole, (roleCounts.get(application.jobRole) || 0) + 1);

      const source = sourceStats.get(application.source) || {
        source: application.source,
        applications: 0,
        interviews: 0,
        offers: 0,
        rejected: 0
      };
      source.applications += 1;
      if (application.status === "Interview") source.interviews += 1;
      if (application.status === "Offer") source.offers += 1;
      if (application.status === "Rejected") source.rejected += 1;
      source.successRate = Math.round(((source.offers + source.interviews) / source.applications) * 100);
      sourceStats.set(application.source, source);
    });

    const mostAppliedRoles = Array.from(roleCounts.entries())
      .map(([role, count]) => ({ role, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    res.json({
      stats,
      rates,
      applicationsPerMonth: Array.from(byMonth.values()),
      sourceSuccess: Array.from(sourceStats.values()),
      mostAppliedRoles,
      monthlyProgress: Array.from(byMonth.values())
    });
  } catch (error) {
    next(error);
  }
});

export default router;
