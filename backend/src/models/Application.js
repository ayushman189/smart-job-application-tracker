import mongoose from "mongoose";

export const STATUSES = ["Applied", "OA", "Interview", "Rejected", "Offer"];
export const SOURCES = ["LinkedIn", "Naukri", "Referral", "Company Website", "Other"];
export const JOB_TYPES = ["Internship", "Full-time", "Remote", "Hybrid"];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true
    },
    jobRole: {
      type: String,
      required: [true, "Job role is required"],
      trim: true
    },
    location: {
      type: String,
      default: ""
    },
    salary: {
      type: String,
      default: ""
    },
    jobType: {
      type: String,
      enum: JOB_TYPES,
      default: "Internship"
    },
    source: {
      type: String,
      enum: SOURCES,
      default: "LinkedIn"
    },
    applicationDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    deadline: {
      type: Date
    },
    interviewDate: {
      type: Date
    },
    status: {
      type: String,
      enum: STATUSES,
      default: "Applied",
      index: true
    },
    notes: {
      type: String,
      default: ""
    },
    favorite: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

applicationSchema.index({ companyName: "text", jobRole: "text" });

export default mongoose.model("Application", applicationSchema);
