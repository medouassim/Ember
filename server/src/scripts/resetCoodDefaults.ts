import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Academy from "../models/Academy.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

/**
 * Clears COOD's old schema defaults from other academies, so the neutral
 * fallbacks apply (the landing page's "Welcome to {name}", no subject).
 *
 *   npm run reset:cood-defaults -- --dry-run   # report only, no writes
 *   npm run reset:cood-defaults                # apply
 *
 * - tagline: removed only when all three parts still equal the old default
 *   ("It's All" / "Cood" / "Man!"); a tagline the owner changed is kept.
 * - pathName: removed when it is still "coding", the old default subject. An
 *   academy that really teaches coding loses it too, so check the dry run; the
 *   owner can set it again in Academy Settings.
 * - Theme colours equal to the old defaults are only counted, not changed.
 * - COOD itself (slug "cood") is never touched.
 *
 * Reads and writes the raw collection, so only stored values count: a field
 * that was never stored already gets the new default. Idempotent: a second
 * run finds nothing to reset.
 */

const isDryRun = process.argv.includes("--dry-run");

const COOD_SLUG = "cood";
const OLD_TAGLINE = { prefix: "It's All", highlight: "Cood", suffix: "Man!" };
const OLD_SUBJECT = "coding";
const OLD_COLORS = { primaryColor: "#7C3AED", secondaryColor: "#E14011" };

type RawAcademy = {
  _id: mongoose.Types.ObjectId;
  name?: string;
  slug?: string;
  pathName?: string;
  tagline?: { prefix?: string; highlight?: string; suffix?: string };
  theme?: { primaryColor?: string; secondaryColor?: string };
};

async function reset() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    const { host, name } = mongoose.connection;
    console.log(`MongoDB connected: ${host}/${name}`);
    if (isDryRun) console.log("\n*** DRY RUN — nothing will be written ***");

    const academies = await Academy.collection
      .find<RawAcademy>({ slug: { $ne: COOD_SLUG } })
      .toArray();
    console.log(`\nAcademies other than COOD: ${academies.length}\n`);

    const totals = { tagline: 0, pathName: 0, oldColors: 0 };
    for (const academy of academies) {
      const t = academy.tagline;
      const oldTagline =
        t?.prefix === OLD_TAGLINE.prefix &&
        t?.highlight === OLD_TAGLINE.highlight &&
        t?.suffix === OLD_TAGLINE.suffix;
      const oldSubject = academy.pathName === OLD_SUBJECT;
      const oldColors =
        academy.theme?.primaryColor === OLD_COLORS.primaryColor &&
        academy.theme?.secondaryColor === OLD_COLORS.secondaryColor;

      const unset: Record<string, ""> = {};
      if (oldTagline) unset.tagline = "";
      if (oldSubject) unset.pathName = "";
      if (oldTagline) totals.tagline++;
      if (oldSubject) totals.pathName++;
      if (oldColors) totals.oldColors++;

      const changes = Object.keys(unset);
      const label = `${academy.name ?? "(no name)"} [${academy.slug}]`;
      const colorNote = oldColors ? " (stored colours are the old defaults: left as they are)" : "";
      if (!changes.length) {
        console.log(`   OK      ${label}${colorNote}`);
        continue;
      }
      console.log(`   ${isDryRun ? "WOULD" : "RESET"}   ${label}: ${changes.join(", ")}${colorNote}`);
      if (!isDryRun) await Academy.collection.updateOne({ _id: academy._id }, { $unset: unset });
    }

    const verb = isDryRun ? "Would reset" : "Reset";
    console.log(`\n${verb}: tagline on ${totals.tagline}, pathName on ${totals.pathName} academies.`);
    console.log(`Stored old default colours (not changed): ${totals.oldColors} academies.`);
  } catch (error) {
    console.error("\nReset failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

reset();
