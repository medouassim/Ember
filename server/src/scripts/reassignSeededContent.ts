import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Academy from "../models/Academy.js";
import User from "../models/User.js";
import Path from "../models/Path.js";
import Lesson from "../models/Lesson.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

/**
 * Hands COOD's seeded paths and lessons to one of COOD's instructors.
 *
 *   INSTRUCTOR_EMAIL=… npm run reassign:seeded-content -- --dry-run   # report only
 *   INSTRUCTOR_EMAIL=… npm run reassign:seeded-content                # apply
 *
 * The seed scripts set createdBy to the owner account, and only a path's
 * creator (an instructor) may edit it, so nobody could edit the seeded content.
 *
 * - The instructor is looked up by email AND COOD's academyId AND role
 *   "instructor": the same email can exist in several academies.
 * - Only COOD's paths and lessons whose createdBy is COOD's owner are changed.
 *   Anything an instructor created is left alone.
 * - Idempotent: once reassigned, nothing is owned by the owner any more, so a
 *   second run changes nothing.
 * - updatedAt is left as it was: only the owner changes, not the content.
 */

const ACADEMY_SLUG = "cood";
const isDryRun = process.argv.includes("--dry-run");

async function reassign() {
  const email = process.env.INSTRUCTOR_EMAIL?.trim().toLowerCase();
  if (!email) {
    console.error("Set INSTRUCTOR_EMAIL to the email of a COOD instructor.");
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI!);
    const { host, name } = mongoose.connection;
    console.log(`MongoDB connected: ${host}/${name}`);
    if (isDryRun) console.log("\n*** DRY RUN — nothing will be written ***");

    const academy = await Academy.findOne({ slug: ACADEMY_SLUG });
    if (!academy) throw new Error(`No academy with slug "${ACADEMY_SLUG}"`);

    const instructor = await User.findOne({
      email,
      academyId: academy._id,
      role: "instructor",
    });
    if (!instructor) {
      throw new Error(`No instructor with email ${email} in ${academy.name} (${academy._id})`);
    }

    const ownerId = academy.ownerId;
    console.log(`\nAcademy:    ${academy.name} [${academy._id}]`);
    console.log(`Owner:      [${ownerId}]`);
    console.log(`Instructor: ${instructor.username} <${instructor.email}> [${instructor._id}]`);

    const inAcademy = { academyId: academy._id };
    const ownedByOwner = { ...inAcademy, createdBy: ownerId };

    const counts = async (filter: object) =>
      Promise.all([Path.countDocuments(filter), Lesson.countDocuments(filter)]);
    const [total, owned, theirs] = await Promise.all([
      counts(inAcademy),
      counts(ownedByOwner),
      counts({ ...inAcademy, createdBy: instructor._id }),
    ]);
    const [pathsToMove, lessonsToMove] = owned;

    console.log("");
    ["Paths", "Lessons"].forEach((label, i) => {
      console.log(
        `${label.padEnd(8)} total ${total[i]}, owned by the owner ${owned[i]}, already the instructor's ${theirs[i]}, other ${total[i] - owned[i] - theirs[i]}`
      );
    });

    const names = await Path.find(ownedByOwner).select("name").sort({ name: 1 }).lean();
    if (names.length) console.log(`\nPaths to reassign: ${names.map((p) => p.name).join(", ")}`);

    if (isDryRun) {
      console.log(`\nWould reassign ${pathsToMove} paths and ${lessonsToMove} lessons.`);
      return;
    }

    const set = { $set: { createdBy: instructor._id } };
    const paths = await Path.updateMany(ownedByOwner, set, { timestamps: false });
    const lessons = await Lesson.updateMany(ownedByOwner, set, { timestamps: false });
    console.log(`\nReassigned ${paths.modifiedCount} paths and ${lessons.modifiedCount} lessons.`);
  } catch (error) {
    console.error("\nReassignment failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

reassign();
