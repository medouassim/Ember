import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

/**
 * One-off migration: global user uniqueness -> per-academy uniqueness.
 *
 * Mongoose only ever ADDS indexes, so the old global `email_1` / `username_1`
 * unique indexes survive a schema change and keep enforcing global uniqueness.
 * They have to be dropped explicitly or the multi-tenancy fix does nothing.
 *
 *   npm run migrate:user-indexes -- --dry-run   # report only, no writes
 *   npm run migrate:user-indexes                # apply
 *
 * Safe to re-run: dropping an already-dropped index and creating an existing
 * index are both treated as no-ops.
 */

const OLD_INDEXES = ["email_1", "username_1"];
const NEW_INDEXES: { name: string; key: Record<string, 1> }[] = [
  { name: "academyId_1_email_1", key: { academyId: 1, email: 1 } },
  { name: "academyId_1_username_1", key: { academyId: 1, username: 1 } },
];

const isDryRun = process.argv.includes("--dry-run");

async function findDuplicatesWithinAcademy(
  users: mongoose.mongo.Collection,
  field: "email" | "username"
) {
  return users
    .aggregate([
      {
        $group: {
          _id: { academyId: "$academyId", value: `$${field}` },
          count: { $sum: 1 },
          userIds: { $push: "$_id" },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ])
    .toArray();
}

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("MongoDB connected");
    if (isDryRun) console.log("\n*** DRY RUN — nothing will be modified ***");

    const users = mongoose.connection.db!.collection("users");

    const before = await users.indexes();
    console.log("\nCurrent indexes:");
    before.forEach((i) =>
      console.log(`   ${i.name}  ${JSON.stringify(i.key)}  unique=${!!i.unique}`)
    );

    // ── Pre-flight ────────────────────────────────────────────────────────
    // The new indexes are unique, so the build fails if any academy already
    // holds two users with the same email or username. Check before touching
    // anything, so a failure leaves the old indexes in place.
    console.log("\nChecking for duplicates within a single academy...");
    const [dupeEmails, dupeUsernames] = await Promise.all([
      findDuplicatesWithinAcademy(users, "email"),
      findDuplicatesWithinAcademy(users, "username"),
    ]);

    if (dupeEmails.length > 0 || dupeUsernames.length > 0) {
      console.error("\nABORTED — these must be resolved by hand first:");
      for (const d of dupeEmails) {
        console.error(
          `   email "${d._id.value}" appears ${d.count}x in academy ${d._id.academyId} — ${d.userIds.join(", ")}`
        );
      }
      for (const d of dupeUsernames) {
        console.error(
          `   username "${d._id.value}" appears ${d.count}x in academy ${d._id.academyId} — ${d.userIds.join(", ")}`
        );
      }
      console.error("\nNo changes were made.");
      await mongoose.disconnect();
      process.exit(1);
    }
    console.log("   none found — safe to proceed");

    const existingNames = new Set(before.map((i) => i.name));

    // ── Drop the old global unique indexes ────────────────────────────────
    console.log("\nDropping old global unique indexes:");
    for (const name of OLD_INDEXES) {
      if (!existingNames.has(name)) {
        console.log(`   ${name} — not present, skipping`);
        continue;
      }
      if (isDryRun) {
        console.log(`   ${name} — WOULD DROP`);
        continue;
      }
      await users.dropIndex(name);
      console.log(`   ${name} — dropped`);
    }

    // ── Create the per-academy compound unique indexes ────────────────────
    console.log("\nCreating per-academy compound unique indexes:");
    for (const { name, key } of NEW_INDEXES) {
      if (existingNames.has(name)) {
        console.log(`   ${name} — already exists, skipping`);
        continue;
      }
      if (isDryRun) {
        console.log(`   ${name} ${JSON.stringify(key)} — WOULD CREATE`);
        continue;
      }
      await users.createIndex(key, { unique: true, name });
      console.log(`   ${name} — created`);
    }

    if (!isDryRun) {
      const after = await users.indexes();
      console.log("\nFinal indexes:");
      after.forEach((i) =>
        console.log(`   ${i.name}  ${JSON.stringify(i.key)}  unique=${!!i.unique}`)
      );
    }

    console.log(
      isDryRun ? "\nDry run complete — no changes made." : "\nMigration complete."
    );
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("\nMigration failed:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

migrate();
