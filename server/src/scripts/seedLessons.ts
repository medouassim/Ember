import mongoose from "mongoose";
import dotenv from "dotenv";
import Lesson from "../models/Lesson.js";

dotenv.config();

const lessons = [
  // Frontend path (Naruto)
  {
    title: "What is HTML?",
    type: "theory",
    floor: 0,
    order: 1,
    xpReward: 10,
    mdxSlug: "frontend/floor-0/01-what-is-html",
    house: "frontend",
  },
  {
    title: "Your First Tags",
    type: "challenge",
    floor: 0,
    order: 2,
    xpReward: 25,
    mdxSlug: "frontend/floor-0/02-first-tags",
    house: "frontend",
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
    house: "frontend",
  },
  // Backend path (AoT)
  {
    title: "What is a Server?",
    type: "theory",
    floor: 0,
    order: 1,
    xpReward: 10,
    mdxSlug: "backend/floor-0/01-what-is-a-server",
    house: "backend",
  },
  {
    title: "HTTP Request Practice",
    type: "challenge",
    floor: 0,
    order: 2,
    xpReward: 25,
    mdxSlug: "backend/floor-0/02-http-request-practice",
    house: "backend",
    challenge: {
      prompt: "Return a JSON response containing { \"message\": \"Hello from the server\" }",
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
    house: "intro-computers",
  },
  {
    title: "Computer Parts Quiz",
    type: "quiz",
    floor: 0,
    order: 2,
    xpReward: 15,
    mdxSlug: "intro-computers/floor-0/02-computer-parts-quiz",
    house: "intro-computers",
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to MongoDB");

    await Lesson.deleteMany({});
    console.log("Cleared existing lessons");

    await Lesson.insertMany(lessons);
    console.log(`Seeded ${lessons.length} lessons`);

    await mongoose.disconnect();
    console.log("Done ✅");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
}

seed();