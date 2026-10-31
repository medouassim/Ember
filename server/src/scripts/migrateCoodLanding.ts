import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Academy from "../models/Academy.js";
import Path from "../models/Path.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

/**
 * Saves COOD's landing look as COOD's own settings, now that the app no longer
 * draws it for every academy (Session G).
 *
 *   npm run migrate:cood-landing -- --dry-run   # report only, no writes
 *   npm run migrate:cood-landing                # apply
 *
 * On COOD (found by slug, in this data script only):
 * - location: "Médéa, DZ", 36.2641, 2.7539
 * - hero background: the "Code" preset
 * - hero icons: the six glyphs the hero used to draw, as lucide names
 * - theme: the violet, orange and muted grey COOD has always shown, written
 *   only where COOD never stored a value (the schema defaults changed)
 * - its six seeded paths (matched by slug within COOD): the card label, the
 *   watermark icon and the tags the landing used to hard-code
 *
 * Only empty values are filled: anything the owner already set is kept and
 * reported. Idempotent: a second run finds nothing to do.
 */

const isDryRun = process.argv.includes("--dry-run");

const COOD_SLUG = "cood";

const COOD_LOCATION = { place: "Médéa, DZ", latitude: 36.2641, longitude: 2.7539 };
const COOD_BACKGROUND_PRESET = "code";
// The hero's old glyphs (wand, bolt, wing, fist, eye, rocket) in their old order.
const COOD_ICONS = ["wand-sparkles", "zap", "feather", "hand-fist", "eye", "rocket"];
// The defaults COOD was created with, before Session G's neutral ones.
const COOD_THEME = { primaryColor: "#7C3AED", secondaryColor: "#E14011", textMutedColor: "#737373" };

const COOD_PATHS: Record<string, { label: string; icon: string; tags: string[] }> = {
  "intro-computers": { label: "Harry Potter universe", icon: "wand-sparkles", tags: ["Hardware", "Files", "Terminal", "The internet"] },
  frontend: { label: "Naruto universe", icon: "zap", tags: ["HTML", "CSS", "JavaScript", "React"] },
  backend: { label: "Attack on Titan universe", icon: "feather", tags: ["Node.js", "APIs", "SQL", "Auth"] },
  fullstack: { label: "One Punch Man universe", icon: "hand-fist", tags: ["Frontend", "Backend", "Deploy", "Testing"] },
  "cs-fundamentals": { label: "Death Note universe", icon: "eye", tags: ["Algorithms", "Data structures", "Big O", "Logic"] },
  nextjs: { label: "My Hero Academia universe", icon: "rocket", tags: ["App router", "Server components", "API routes", "Deploy"] },
};

type RawAcademy = {
  _id: mongoose.Types.ObjectId;
  name?: string;
  location?: { place?: string; latitude?: number | null; longitude?: number | null };
  heroBackground?: { kind?: string; presetId?: string };
  heroIcons?: { names?: string[] };
  theme?: Record<string, string | undefined>;
};

type RawPath = {
  _id: mongoose.Types.ObjectId;
  slug: string;
  label?: string;
  icon?: string;
  tags?: string[];
};

const isEmpty = (value: unknown) =>
  value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);

function report(action: "SET" | "KEPT" | "OK", what: string, detail = "") {
  const verb = action === "SET" ? (isDryRun ? "WOULD SET" : "SET") : action;
  console.log(`   ${verb.padEnd(9)} ${what}${detail ? `: ${detail}` : ""}`);
}

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    const { host, name } = mongoose.connection;
    console.log(`MongoDB connected: ${host}/${name}`);
    if (isDryRun) console.log("\n*** DRY RUN — nothing will be written ***");

    // Raw collection: only stored values count, not schema defaults.
    const cood = await Academy.collection.findOne<RawAcademy>({ slug: COOD_SLUG });
    if (!cood) {
      console.error(`\nNo academy with slug "${COOD_SLUG}". Nothing to do.`);
      process.exitCode = 1;
      return;
    }
    console.log(`\n${cood.name ?? "(no name)"} [${COOD_SLUG}]`);

    const set: Record<string, unknown> = {};

    const loc = cood.location;
    if (isEmpty(loc?.place) && isEmpty(loc?.latitude) && isEmpty(loc?.longitude)) {
      set.location = COOD_LOCATION;
      report("SET", "location", `${COOD_LOCATION.place} (${COOD_LOCATION.latitude}, ${COOD_LOCATION.longitude})`);
    } else {
      const same =
        loc?.place === COOD_LOCATION.place &&
        loc?.latitude === COOD_LOCATION.latitude &&
        loc?.longitude === COOD_LOCATION.longitude;
      report(same ? "OK" : "KEPT", "location", JSON.stringify(loc));
    }

    const bg = cood.heroBackground;
    if (isEmpty(bg?.kind) || bg?.kind === "default") {
      set["heroBackground.kind"] = "preset";
      set["heroBackground.presetId"] = COOD_BACKGROUND_PRESET;
      report("SET", "hero background", `preset "${COOD_BACKGROUND_PRESET}"`);
    } else {
      const same = bg?.kind === "preset" && bg.presetId === COOD_BACKGROUND_PRESET;
      report(same ? "OK" : "KEPT", "hero background", `${bg?.kind}${bg?.presetId ? ` "${bg.presetId}"` : ""}`);
    }

    if (isEmpty(cood.heroIcons?.names)) {
      set.heroIcons = { setId: null, names: COOD_ICONS };
      report("SET", "hero icons", COOD_ICONS.join(", "));
    } else {
      const same = cood.heroIcons!.names!.join() === COOD_ICONS.join();
      report(same ? "OK" : "KEPT", "hero icons", cood.heroIcons!.names!.join(", "));
    }

    for (const [field, value] of Object.entries(COOD_THEME)) {
      if (isEmpty(cood.theme?.[field])) {
        set[`theme.${field}`] = value;
        report("SET", `theme.${field}`, `${value} (was never stored)`);
      } else {
        report(cood.theme![field] === value ? "OK" : "KEPT", `theme.${field}`, cood.theme![field]);
      }
    }

    const changes = Object.keys(set).length;
    if (changes && !isDryRun) await Academy.collection.updateOne({ _id: cood._id }, { $set: set });

    // The six seeded paths' card details, within COOD only.
    const paths = await Path.collection
      .find<RawPath>({ academyId: cood._id, slug: { $in: Object.keys(COOD_PATHS) } })
      .toArray();
    console.log(`\nCOOD paths matched: ${paths.length} of ${Object.keys(COOD_PATHS).length}`);
    let pathChanges = 0;
    for (const path of paths) {
      const wanted = COOD_PATHS[path.slug];
      const pathSet: Record<string, unknown> = {};
      if (isEmpty(path.label)) pathSet.label = wanted.label;
      if (isEmpty(path.icon)) pathSet.icon = wanted.icon;
      if (isEmpty(path.tags)) pathSet.tags = wanted.tags;
      const fields = Object.keys(pathSet);
      if (fields.length) {
        pathChanges += fields.length;
        report("SET", `path ${path.slug}`, fields.join(", "));
        if (!isDryRun) await Path.collection.updateOne({ _id: path._id }, { $set: pathSet });
      } else {
        report("OK", `path ${path.slug}`, "label, icon and tags already set");
      }
    }

    const verb = isDryRun ? "Would set" : "Set";
    console.log(`\n${verb}: ${changes} academy field(s), ${pathChanges} path field(s).`);
  } catch (error) {
    console.error("\nMigration failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

migrate();
