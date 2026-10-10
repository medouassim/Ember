import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Lesson from "../models/Lesson.js";
import Academy from "../models/Academy.js";
import User from "../models/User.js";
import Path from "../models/Path.js";
import { buildLessonSlug } from "../lib/lessonSlug.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

// Listed in order: each path's lessons go on its first floor, numbered
// 1..n in this order. Slugs are generated like createLesson does.
const lessonsData = [
  // Frontend path (Naruto)
  {
    title: "What is HTML?",
    type: "theory",
    xpReward: 10,
    pathSlug: "frontend",
  },
  {
    title: "Your First Tags",
    type: "challenge",
    xpReward: 25,
    pathSlug: "frontend",
    challenge: {
      prompt: "Create an `h1` tag with the text 'Welcome to COOD' and a paragraph tag with the text 'Let\'s start building.'",
      testCases: [{ expectedOutput: "<h1>Welcome to COOD</h1><p>Let's start building.</p>" }],
    },
  },
  {
    title: "HTML Basics Quiz",
    type: "quiz",
    xpReward: 15,
    pathSlug: "frontend",
  },
  // Backend path (AoT)
  {
    title: "What is a Server?",
    type: "theory",
    xpReward: 10,
    pathSlug: "backend",
  },
  {
    title: "HTTP Request Practice",
    type: "challenge",
    xpReward: 25,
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
    xpReward: 10,
    pathSlug: "intro-computers",
  },
  {
    title: "Computer Parts Quiz",
    type: "quiz",
    xpReward: 15,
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

    // Look up each path by slug — run `npm run seed:paths` first
    const paths = await Path.find({ academyId: academy._id });
    const pathBySlug = new Map(paths.map((p) => [p.slug, p]));

    const missingSlug = lessonsData.find((l) => !pathBySlug.get(l.pathSlug)?.floors.length);
    if (missingSlug) {
      console.error(
        `❌ Path "${missingSlug.pathSlug}" not found for COOD — run \`npm run seed:paths\` first`
      );
      process.exit(1);
    }

    // Attach academyId + createdBy + pathId, the path's first floor, the
    // next order on that floor, and the generated slug.
    const nextOrder = new Map<string, number>();
    const lessons = lessonsData.map(({ pathSlug, ...lesson }) => {
      const path = pathBySlug.get(pathSlug)!;
      const order = (nextOrder.get(pathSlug) ?? 0) + 1;
      nextOrder.set(pathSlug, order);
      return {
        ...lesson,
        academyId: academy._id,
        createdBy: owner._id,
        pathId: path._id,
        floorId: path.floors[0]._id,
        order,
        mdxSlug: buildLessonSlug({ pathSlug, title: lesson.title }),
      };
    });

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