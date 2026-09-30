import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import StudentProfile from "../models/StudentProfile.js";
import type { StudentRank } from "../types/models/studentProfile.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

/**
 * Stage 1 migration: backfill a StudentProfile for every existing student.
 *
 *   npm run migrate:student-profiles -- --dry-run   # report only, no writes
 *   npm run migrate:student-profiles                # apply
 *
 * Reads the users collection through the raw driver rather than the User model
 * on purpose: the learning fields have just been removed from the schema, and
 * Mongoose (strict mode) will not hydrate fields it no longer knows about — so
 * `User.find()` would hand back documents with xp/rank/etc. silently missing.
 *
 * Idempotent: students that already have a profile are skipped, so this is safe
 * to re-run.
 *
 * The old fields are intentionally left in place on the user documents; see the
 * note at the bottom of this file.
 */

const isDryRun = process.argv.includes("--dry-run");

const VALID_RANKS: StudentRank[] = [
  "crasher",
  "glitcher",
  "debugger",
  "builder",
  "architect",
];

// The raw driver hands back `rank` as a plain string. Anything unrecognised is
// treated as unranked rather than smuggled past the new schema's enum.
function toRank(value: string | undefined): StudentRank {
  return VALID_RANKS.includes(value as StudentRank)
    ? (value as StudentRank)
    : "crasher";
}

type RawUser = {
  _id: mongoose.Types.ObjectId;
  username?: string;
  academyId?: mongoose.Types.ObjectId;
  enrolledPaths?: mongoose.Types.ObjectId[];
  activePathId?: mongoose.Types.ObjectId | null;
  rank?: string;
  xp?: number;
  currentFloor?: number;
  completedFloors?: number[];
  completedLessons?: mongoose.Types.ObjectId[];
  duelRecord?: { wins?: number; losses?: number; streak?: number };
  pomodoroStreak?: number;
  totalPomodoroSessions?: number;
  lastPomodoroDate?: Date;
  lastReviewDate?: Date;
};

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("MongoDB connected");
    if (isDryRun) console.log("\n*** DRY RUN — nothing will be written ***");

    const usersCollection = mongoose.connection.db!.collection<RawUser>("users");

    const students = await usersCollection.find({ role: "student" }).toArray();
    console.log(`\nFound ${students.length} users with role "student"`);

    const existingProfiles = await StudentProfile.find()
      .select("userId")
      .lean();
    const alreadyHasProfile = new Set(
      existingProfiles.map((p) => p.userId.toString())
    );
    console.log(`Existing StudentProfiles: ${existingProfiles.length}`);

    let created = 0;
    let skipped = 0;
    const problems: string[] = [];

    console.log("");
    for (const student of students) {
      const label = `${student.username ?? "(no username)"} [${student._id}]`;

      if (alreadyHasProfile.has(student._id.toString())) {
        console.log(`   SKIP    ${label} — profile already exists`);
        skipped++;
        continue;
      }

      // academyId is required on both models; a student without one is broken
      // data that this script should surface rather than paper over.
      if (!student.academyId) {
        console.log(`   PROBLEM ${label} — no academyId, cannot create profile`);
        problems.push(label);
        continue;
      }

      const profileData = {
        userId: student._id,
        academyId: student.academyId,
        enrolledPaths: student.enrolledPaths ?? [],
        activePathId: student.activePathId ?? null,
        rank: toRank(student.rank),
        xp: student.xp ?? 0,
        currentFloor: student.currentFloor ?? 0,
        completedFloors: student.completedFloors ?? [],
        completedLessons: student.completedLessons ?? [],
        duelRecord: {
          wins: student.duelRecord?.wins ?? 0,
          losses: student.duelRecord?.losses ?? 0,
          streak: student.duelRecord?.streak ?? 0,
        },
        pomodoroStreak: student.pomodoroStreak ?? 0,
        totalPomodoroSessions: student.totalPomodoroSessions ?? 0,
        ...(student.lastPomodoroDate
          ? { lastPomodoroDate: student.lastPomodoroDate }
          : {}),
        ...(student.lastReviewDate
          ? { lastReviewDate: student.lastReviewDate }
          : {}),
      };

      const summary = `xp=${profileData.xp} rank=${profileData.rank} paths=${profileData.enrolledPaths.length} floors=${profileData.completedFloors.length} lessons=${profileData.completedLessons.length} pomodoro=${profileData.pomodoroStreak}/${profileData.totalPomodoroSessions}`;

      if (isDryRun) {
        console.log(`   WOULD CREATE ${label}`);
        console.log(`                ${summary}`);
        created++;
        continue;
      }

      await StudentProfile.create(profileData);
      console.log(`   CREATED ${label}`);
      console.log(`           ${summary}`);
      created++;
    }

    console.log("\n─────────────────────────────────────────");
    console.log(`${isDryRun ? "Would create" : "Created"}: ${created}`);
    console.log(`Skipped (already had a profile): ${skipped}`);
    if (problems.length > 0) {
      console.log(`Problems (not migrated): ${problems.length}`);
      problems.forEach((p) => console.log(`   ${p}`));
    }
    console.log("─────────────────────────────────────────");

    console.log(
      isDryRun
        ? "\nDry run complete — no changes made."
        : "\nMigration complete. The old learning fields are still present on the" +
            "\nuser documents as a fallback; clear them only after Stage 2 is verified."
    );

    await mongoose.disconnect();
    process.exit(problems.length > 0 ? 1 : 0);
  } catch (error) {
    console.error("\nMigration failed:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

migrate();
