import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import bcrypt from "bcryptjs";
import Academy from "../models/Academy.js";
import User from "../models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to MongoDB");

    // Check if COOD academy already exists
    let academy = await Academy.findOne({ slug: "cood" });

    if (academy) {
      console.log("COOD academy already exists — skipping creation");
    } else {
      // Step 1: Create the owner account WITHOUT academyId first
      // (we'll add it after the academy is created)
      const passwordHash = await bcrypt.hash("cood123456", 10);

      const owner = new User({
        username: "cood_owner",
        email: "owner@cood.dev",
        passwordHash,
        role: "owner",
      });

      // Step 2: Create the academy, referencing the owner
      academy = await Academy.create({
        name: "COOD",
        slug: "cood",
        ownerId: owner._id,
        pathName: "coding",
        plan: "free",
      });

      // Step 3: Now attach the academyId to the owner and save
      owner.academyId = academy._id;
      await owner.save({ validateBeforeSave: false });
      // validateBeforeSave: false because academyId is required
      // and we're setting it in two steps

      console.log("✅ Created COOD academy + owner account");
      console.log("   Email: owner@cood.dev");
      console.log("   Password: cood123456");
    }

    console.log("Academy ID:", academy._id.toString());
    console.log("Done ✅");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
}

seed();