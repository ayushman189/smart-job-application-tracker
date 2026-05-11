import Activity from "../models/Activity.js";

export const logActivity = async ({ user, application, action, details }) => {
  try {
    await Activity.create({ user, application, action, details });
  } catch (error) {
    console.error("Activity log failed", error.message);
  }
};
