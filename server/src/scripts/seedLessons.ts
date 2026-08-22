import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Lesson from "../models/Lesson.js";
import Academy from "../models/Academy.js";
import User from "../models/User.js";
import Path from "../models/Path.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

const lessonsData = [
  // Frontend path (Naruto)
  {
    title: "What is HTML?",
    type: "theory",
    floor: 0,
    order: 1,
    xpReward: 10,
    mdxSlug: "frontend/floor-0/01-what-is-html",
    pathSlug: "frontend",
  },
  {
    title: "Your First Tags",
    type: "challenge",
    floor: 0,
    order: 2,
    xpReward: 25,
    mdxSlug: "frontend/floor-0/02-first-tags",
    pathSlug: "frontend",
    challenge: {
      prompt: "Create an `h1` tag with the text 'Welcome to COOD' and a paragraph tag with the text 'Let\'s start building.'",
      testCases: [{ expectedOutput: "<h1>Welcome to COOD</h1><p>Let's start building.</p>" }],
    },
  },
  {
    title: "HTML Basics Quiz",
    type: "quiz",
    floor: 0,
    order: 3,
    xpReward: 15,
    mdxSlug: "frontend/floor-0/03-html-basics-quiz",
    pathSlug: "frontend",
  },
  // Backend path (AoT)
  {
    title: "What is a Server?",
    type: "theory",
    floor: 0,
    order: 1,
    xpReward: 10,
    mdxSlug: "backend/floor-0/01-what-is-a-server",
    pathSlug: "backend",
  },
  {
    title: "HTTP Request Practice",
    type: "challenge",
    floor: 0,
    order: 2,
    xpReward: 25,
    mdxSlug: "backend/floor-0/02-http-request-practice",
    pathSlug: "backend",
    challenge: {
      prompt: 'Return a JSON response containing { "message": "Hello from the server" }',
      testCases: [{ expectedOutput: '{"message":"Hello from the server"}' }],
    },
  },
  // Intro computers path (HP)
  {
    title: "What is a PC?",
    type: "theory",
    floor: 0,
    order: 1,
    xpReward: 10,
    mdxSlug: "intro-computers/floor-0/01-what-is-a-pc",
    pathSlug: "intro-computers",
  },
  {
    title: "Computer Parts Quiz",
    type: "quiz",
    floor: 0,
    order: 2,
    xpReward: 15,
    mdxSlug: "intro-computers/floor-0/02-computer-parts-quiz",
    pathSlug: "intro-computers",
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

    // Look up each path's real _id by slug — run `npm run seed:paths` first
    const paths = await Path.find({ academyId: academy._id });
    const pathIdBySlug = new Map(paths.map((p) => [p.slug, p._id]));

    const missingSlug = lessonsData.find((l) => !pathIdBySlug.has(l.pathSlug));
    if (missingSlug) {
      console.error(
        `❌ Path "${missingSlug.pathSlug}" not found for COOD — run \`npm run seed:paths\` first`
      );
      process.exit(1);
    }

    // Attach academyId + createdBy + real pathId to every lesson
    const lessons = lessonsData.map(({ pathSlug, ...lesson }) => ({
      ...lesson,
      academyId: academy._id,
      createdBy: owner._id,
      pathId: pathIdBySlug.get(pathSlug),
    }));

    // Only clear lessons belonging to THIS academy — safer if you ever have more
    await Lesson.deleteMany({ academyId: academy._id });
    console.log("Cleared existing COOD lessons");

    await Lesson.insertMany(lessons);
    console.log(`Seeded ${lessons.length} lessons for COOD`);

    await mongoose.disconnect();
    console.log("Done ✅");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
}

seed();