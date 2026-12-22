import path from "path";
import { pathToFileURL } from "url";
import mongoose from "mongoose";
import Admin from "../models/admin.model.js";

const seedAdmin = async () => {
  try {
    const count = await Admin.countDocuments();
    if (count > 0) return;

    await Admin.create({
      name: "Super Admin",
      email: "blck@gmail.com",
      password: "blck@123",
      role: "Super Admin",
    });

    console.log("✅ Default admin created → admin@gmail.com / 123456");
  } catch (error) {
    console.error("❌ Admin seeder failed:", error.message);
  }
};

// Allow running directly via: node seeders/admin.seeder.js
const isDirectRun =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  await import("dotenv/config");
  const { default: connectDB } = await import("../config/db.config.js");
  await connectDB();
  await seedAdmin();
  await mongoose.disconnect();
}

export default seedAdmin;
