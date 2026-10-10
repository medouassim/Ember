import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Path, { DEFAULT_FLOOR_NAME } from "../models/Path.js";
import Academy from "../models/Academy.js";
import User from "../models/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

// Extracted verbatim from client/src/components/academy/PathsSection.tsx's
// PATHS array (source of truth for slugs/colors) — bg -> accentColor,
// border/text (identical for every path there) -> goldColor,
// textMuted -> lightColor. `title` there is used as the description here.
const pathsData = [
  {
    name: "Intro to computers",
    slug: "intro-computers",
    description: "The muggle world",
    accentColor: "#E8B92F",
    goldColor: "#1A1400",
    lightColor: "#4A3D00",
  },
  {
    name: "Frontend dev",
    slug: "frontend",
    description: "The hidden leaf of the web",
    accentColor: "#FF7A1A",
    goldColor: "#2E0F00",
    lightColor: "#3D1400",
  },
  {
    name: "Backend dev",
    slug: "backend",
    description: "Beyond the walls",
    accentColor: "#7A8B3C",
    goldColor: "#131A08",
    lightColor: "#1F2A0F",
  },
  {
    name: "Full stack",
    slug: "fullstack",
    description: "One dev, every layer",
    accentColor: "#E63946",
    goldColor: "#2E0508",
    lightColor: "#440A0F",
  },
  {
    name: "CS fundamentals",
    slug: "cs-fundamentals",
    description: "The rules of the notebook",
    accentColor: "#EDE8DC",
    goldColor: "#1C1710",
    lightColor: "#3A2F22",
  },
  {
    name: "Next.js",
    slug: "nextjs",
    description: "Go beyond, ship it",
    accentColor: "#1FAE6B",
    goldColor: "#062818",
    lightColor: "#0F4A34",
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to MongoDB");

    // Find COOD academy and its owner
    const academy = await Academy.findOne({ slug: "cood" });
    if (!academy) {
      console.error("❌ COOD academy not found — run `npm run seed:academy` first");
      process.exit(1);
    }

    const owner = await User.findOne({ email: "owner@cood.dev" });
    if (!owner) {
      console.error("❌ Owner account not found — run `npm run seed:academy` first");
      process.exit(1);
    }

    // Attach academyId + createdBy + the default first floor to every path
    const paths = pathsData.map((path) => ({
      ...path,
      floors: [{ name: DEFAULT_FLOOR_NAME }],
      academyId: academy._id,
      createdBy: owner._id,
    }));

    // Only clear paths belonging to THIS academy — safer if you ever have more
    await Path.deleteMany({ academyId: academy._id });
    console.log("Cleared existing COOD paths");

    await Path.insertMany(paths);
    console.log(`Seeded ${paths.length} paths for COOD`);

    await mongoose.disconnect();
    console.log("Done ✅");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
}

seed();
