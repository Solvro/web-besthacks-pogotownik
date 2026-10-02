import { migrate } from "drizzle-orm/node-postgres/migrator";
import path from "node:path";

import database from "@/db";

import { syncSheltersIfStale } from "./services/shelters";

export async function runStartupTasks() {
  // A database outage must not take down the whole site, layers without the database keep working
  try {
    await migrate(database, {
      migrationsFolder: path.join(process.cwd(), "drizzle"),
    });
  } catch (error) {
    console.error("Database migration failed:", error);
    return;
  }
  void syncSheltersIfStale();
}
