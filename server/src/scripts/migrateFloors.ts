import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../../.env") });

/**
 * One-off migration: numeric `Lesson.floor` -> real floors with ids.
 *
 *   npm run migrate:floors -- --dry-run   # report only, no writes
 *   npm run migrate:floors                # apply
 *
 * Per path (raw documents — the old `floor` field is no longer in the schema):
 * - No floors yet: one floor per distinct old floor number, in ascending
 *   order of that number, named by position: "Floor 1", "Floor 2", ... (old
 *   floors 0, 4 become "Floor 1", "Floor 2"). A path with no lessons gets
 *   one default floor ("Floor 1").
 * - Each lesson gets the floorId for its old number; `order` is renumbered
 *   1..n within each floor by (old order, createdAt, _id).
 * - unlockThreshold defaults to 100 (strict) where missing.
 *
 * Idempotent: a path that already has floors keeps them untouched (no
 * renames, no new floors). Lessons that still lack a valid floorId — only
 * possible if an earlier run stopped part-way — are mapped via another
 * lesson with the same old number that already has one, else by position
 * when the floor count matches the distinct old numbers (what an interrupted
 * run leaves behind), else onto the first floor with a warning.
 * Renumbering an already-contiguous floor writes nothing. The old `floor`
 * field is left on documents.
 */

const isDryRun = process.argv.includes("--dry-run");
const DEFAULT_UNLOCK_THRESHOLD = 100;
const floorName = (position: number) => `Floor ${position}`;
const DEFAULT_FLOOR_NAME = floorName(1);

type ObjectId = mongoose.Types.ObjectId;
type RawFloor = { _id: ObjectId; name: string; description?: string };
type RawPath = { _id: ObjectId; slug?: string; name?: string; floors?: RawFloor[]; unlockThreshold?: number };
type RawLesson = {
  _id: ObjectId;
  title?: string;
  floor?: unknown;
  floorId?: ObjectId;
  order?: unknown;
  createdAt?: Date;
};

const oldFloorNumber = (lesson: RawLesson): number | null =>
  typeof lesson.floor === "number" && Number.isFinite(lesson.floor) ? lesson.floor : null;

function byOldOrder(a: RawLesson, b: RawLesson): number {
  const ao = typeof a.order === "number" ? a.order : Infinity;
  const bo = typeof b.order === "number" ? b.order : Infinity;
  if (ao !== bo) return ao - bo;
  const at = a.createdAt?.getTime() ?? 0;
  const bt = b.createdAt?.getTime() ?? 0;
  if (at !== bt) return at - bt;
  return a._id.toString().localeCompare(b._id.toString());
}

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("MongoDB connected");
    if (isDryRun) console.log("\n*** DRY RUN — nothing will be modified ***");

    const db = mongoose.connection.db!;
    const pathsColl = db.collection<RawPath>("paths");
    const lessonsColl = db.collection<RawLesson>("lessons");

    const paths = await pathsColl.find({}).toArray();
    const totals = { paths: 0, pathsChanged: 0, floorsCreated: 0, lessonsMoved: 0, lessonsRenumbered: 0, orphans: 0, fallbacks: 0 };

    for (const path of paths) {
      totals.paths++;
      const label = path.slug ?? path.name ?? path._id.toString();
      const lessons = await lessonsColl.find({ pathId: path._id }).toArray();

      const existingFloors: RawFloor[] = Array.isArray(path.floors) ? path.floors : [];
      const floors: RawFloor[] = [...existingFloors];
      const createdFloors: RawFloor[] = [];
      // Distinct old floor numbers, ascending — position i ↔ floors[i].
      const numbers = [...new Set(lessons.map(oldFloorNumber).filter((n): n is number => n !== null))].sort(
        (a, b) => a - b
      );
      const mappingNotes: string[] = [];

      // Path with no floors yet: create them, named by position (a path with
      // no numbered lessons gets the single default "Floor 1").
      if (floors.length === 0) {
        const count = Math.max(numbers.length, 1);
        for (let position = 1; position <= count; position++) {
          const floor = { _id: new mongoose.Types.ObjectId(), name: floorName(position) };
          floors.push(floor);
          createdFloors.push(floor);
        }
        numbers.forEach((n, index) => mappingNotes.push(`old floor ${n} → "${floors[index].name}"`));
      }

      const floorIds = new Set(floors.map((f) => f._id.toString()));
      const isValidFloorId = (id?: ObjectId) => id !== undefined && floorIds.has(id.toString());

      // Old number → floorId, learned from lessons already migrated.
      const learned = new Map<number, ObjectId>();
      for (const lesson of lessons) {
        const n = oldFloorNumber(lesson);
        if (n !== null && isValidFloorId(lesson.floorId) && !learned.has(n)) learned.set(n, lesson.floorId!);
      }
      const positional = floors.length === numbers.length;

      // Target floor per lesson: keep a valid floorId; otherwise map the old
      // number (learned → positional → first floor).
      const target = new Map<string, ObjectId>();
      let orphans = 0;
      let fallbacks = 0;
      for (const lesson of lessons) {
        if (isValidFloorId(lesson.floorId)) {
          target.set(lesson._id.toString(), lesson.floorId!);
          continue;
        }
        if (lesson.floorId) orphans++; // points at a floor that no longer exists
        const n = oldFloorNumber(lesson);
        let floorId = n !== null ? learned.get(n) : undefined;
        if (!floorId && n !== null && positional) floorId = floors[numbers.indexOf(n)]._id;
        if (!floorId) {
          floorId = floors[0]._id;
          // Expected for a no-number lesson on a fresh path; a guess otherwise.
          if (createdFloors.length === 0 || n !== null) fallbacks++;
        }
        target.set(lesson._id.toString(), floorId);
      }

      // Renumber 1..n within each floor by (old order, createdAt, _id).
      const byFloor = new Map<string, RawLesson[]>();
      for (const lesson of lessons) {
        const key = target.get(lesson._id.toString())!.toString();
        byFloor.set(key, [...(byFloor.get(key) ?? []), lesson]);
      }

      let moved = 0;
      let renumbered = 0;
      const ops: mongoose.mongo.AnyBulkWriteOperation<RawLesson>[] = [];
      for (const [floorKey, floorLessons] of byFloor) {
        floorLessons.sort(byOldOrder).forEach((lesson, index) => {
          const floorId = target.get(lesson._id.toString())!;
          const floorChanged = lesson.floorId?.toString() !== floorKey;
          const orderChanged = lesson.order !== index + 1;
          if (!floorChanged && !orderChanged) return;
          if (floorChanged) moved++;
          if (orderChanged) renumbered++;
          ops.push({
            updateOne: { filter: { _id: lesson._id }, update: { $set: { floorId, order: index + 1 } } },
          });
        });
      }

      const pathSet: Partial<RawPath> = {};
      // Only paths that had no floors get them; existing floors are never rewritten.
      if (createdFloors.length > 0) pathSet.floors = floors;
      if (typeof path.unlockThreshold !== "number") pathSet.unlockThreshold = DEFAULT_UNLOCK_THRESHOLD;
      const pathChanged = Object.keys(pathSet).length > 0;

      const floorSummary = floors
        .map((f) => `${f.name}${createdFloors.includes(f) ? "*" : ""}(${byFloor.get(f._id.toString())?.length ?? 0})`)
        .join(", ");
      const changed = pathChanged || ops.length > 0;
      console.log(
        `\n${changed ? (isDryRun ? "WOULD UPDATE" : "UPDATED") : "UNCHANGED"} ${label}: ${lessons.length} lesson(s)` +
          `\n   floors: ${floorSummary}   (* = new, (n) = lessons)` +
          (createdFloors.length > 0
            ? `\n   mapping: ${mappingNotes.length ? mappingNotes.join(", ") : `no lessons → "${DEFAULT_FLOOR_NAME}"`}`
            : `\n   existing floors kept as-is`) +
          `\n   floors created: ${createdFloors.length}, lessons assigned a floor: ${moved}, orders renumbered: ${renumbered}` +
          (pathSet.unlockThreshold !== undefined ? `, unlockThreshold set to ${DEFAULT_UNLOCK_THRESHOLD}` : "") +
          (orphans ? `\n   ⚠ ${orphans} lesson(s) pointed at a missing floor and were re-mapped` : "") +
          (fallbacks ? `\n   ⚠ ${fallbacks} lesson(s) couldn't be matched to a floor and were put on "${floors[0].name}"` : "")
      );

      totals.floorsCreated += createdFloors.length;
      totals.lessonsMoved += moved;
      totals.lessonsRenumbered += renumbered;
      totals.orphans += orphans;
      totals.fallbacks += fallbacks;
      if (changed) totals.pathsChanged++;

      if (!isDryRun) {
        if (pathChanged) await pathsColl.updateOne({ _id: path._id }, { $set: pathSet });
        if (ops.length > 0) await lessonsColl.bulkWrite(ops);
      }
    }

    // Lessons whose pathId matches no path can't be placed on a floor.
    const pathIds = paths.map((p) => p._id);
    const strays = await lessonsColl.countDocuments({ pathId: { $nin: pathIds } });

    console.log(
      `\n${isDryRun ? "Dry run" : "Migration"} complete: ${totals.paths} path(s), ${totals.pathsChanged} ${isDryRun ? "to change" : "changed"}; ` +
        `${totals.floorsCreated} floor(s) created, ${totals.lessonsMoved} lesson(s) assigned a floor, ` +
        `${totals.lessonsRenumbered} order(s) renumbered` +
        (totals.orphans ? `, ${totals.orphans} orphaned floorId(s) re-mapped` : "") +
        (totals.fallbacks ? `, ${totals.fallbacks} unmatched lesson(s) put on a path's first floor` : "") +
        (strays ? `\n⚠ ${strays} lesson(s) belong to no existing path and were left untouched` : "")
    );

    await mongoose.disconnect();
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrate();
