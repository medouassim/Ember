import "dotenv/config";
import mongoose from "mongoose";
import { writeFileSync, mkdirSync } from "fs";

async function main() {
  await mongoose.connect(process.env.MONGO_URI!);
  mkdirSync("backups", { recursive: true });
  for (const name of ["paths", "lessons"]) {
    const docs = await mongoose.connection.db!.collection(name).find({}).toArray();
    writeFileSync(`backups/${name}-${Date.now()}.json`, JSON.stringify(docs, null, 2));
    console.log(name, docs.length);
  }
  await mongoose.disconnect();
}
main();