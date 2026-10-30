import mongoose, { type Model } from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import User from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";
import Progress from "../models/Progress.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

/**
 * Removes fields that old documents still carry but no schema reads any more.
 *
 *   npm run cleanup:legacy-fields -- --dry-run   # report only, no writes
 *   npm run cleanup:legacy-fields                # apply
 *
 * - users: the learning state that moved to StudentProfile
 *   (migrateStudentProfiles.ts copied it; this drops the originals).
 * - studentprofiles: duelRecord and lastReviewDate (removed), and the floor
 *   fields that pathState.ts now derives.
 * - progresses: hintsUsed, needsReview and reviewAt (removed).
 *
 * Uses the raw collections, since Mongoose won't hydrate fields its schema no
 * longer has. A field still declared in the current schema is never touched:
 * the script refuses to start if the list below names one.
 * Idempotent: a second run finds nothing to remove.
 */

const isDryRun = process.argv.includes("--dry-run");

// Only the parts of a model this script uses, so the three models fit one list.
type LegacyModel = Pick<Model<unknown>, "schema" | "collection" | "modelName">;

const LEGACY: { model: LegacyModel; fields: string[] }[] = [
  {
    model: User,
    fields: [
      "xp", "rank", "enrolledPaths", "activePathId", "currentFloor", "completedFloors",
      "completedLessons", "duelRecord", "pomodoroStreak", "totalPomodoroSessions",
      "lastPomodoroDate", "lastReviewDate",
    ],
  },
  { model: StudentProfile, fields: ["duelRecord", "lastReviewDate", "currentFloor", "completedFloors"] },
  { model: Progress, fields: ["hintsUsed", "needsReview", "reviewAt"] },
];

async function cleanup() {
  // Safety first: never unset a field the app still uses.
  for (const { model, fields } of LEGACY) {
    const live = fields.filter((field) => model.schema.path(field));
    if (live.length) {
      console.error(`Refusing to run: ${model.modelName} still declares ${live.join(", ")}.`);
      process.exitCode = 1;
      return;
    }
  }

  try {
    await mongoose.connect(process.env.MONGO_URI!);
    const { host, name } = mongoose.connection;
    console.log(`MongoDB connected: ${host}/${name}`);
    if (isDryRun) console.log("\n*** DRY RUN — nothing will be written ***");

    let total = 0;
    for (const { model, fields } of LEGACY) {
      const collection = model.collection;
      console.log(`\n${collection.collectionName} (${await collection.countDocuments()} documents)`);
      for (const field of fields) {
        const filter = { [field]: { $exists: true } };
        const count = await collection.countDocuments(filter);
        total += count;
        if (!count) {
          console.log(`   ${field.padEnd(22)} none`);
          continue;
        }
        if (isDryRun) {
          console.log(`   ${field.padEnd(22)} would remove from ${count}`);
        } else {
          const { modifiedCount } = await collection.updateMany(filter, { $unset: { [field]: "" } });
          console.log(`   ${field.padEnd(22)} removed from ${modifiedCount}`);
        }
      }
    }
    console.log(`\n${isDryRun ? "Would remove" : "Removed"} ${total} field values in all.`);
  } catch (error) {
    console.error("\nCleanup failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

cleanup();
