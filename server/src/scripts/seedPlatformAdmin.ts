import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import bcrypt from "bcryptjs";
import PlatformAdmin from "../models/PlatformAdmin.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

const SEED_USERNAME = "ember_admin";
const SEED_EMAIL = "admin@ember.dev";
const SEED_PASSWORD = "Ember!Admin2026";

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to MongoDB");

    const existing = await PlatformAdmin.findOne({ email: SEED_EMAIL });

    if (existing) {
      console.log("Platform admin already exists — skipping creation");
    } else {
      const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);

      await PlatformAdmin.create({
        username: SEED_USERNAME,
        email: SEED_EMAIL,
        passwordHash,
      });

      console.log("✅ Created platform admin account");
      console.log("   Username:", SEED_USERNAME);
      console.log("   Email:", SEED_EMAIL);
      console.log("   Password:", SEED_PASSWORD);
    }

    console.log("Done ✅");
    await mongoose.disconnect();
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
}

seed();
