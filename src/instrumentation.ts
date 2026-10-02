export async function register() {
  if (
    process.env.NEXT_RUNTIME !== "nodejs" ||
    process.env.NEXT_PHASE === "phase-production-build"
  ) {
    return;
  }

  const { default: path } = await import("node:path");
  const { migrate } = await import("drizzle-orm/node-postgres/migrator");
  const { default: database } = await import("./db");
  const { syncSheltersIfStale } = await import("./lib/services/shelters");

  await migrate(database, {
    migrationsFolder: path.join(process.cwd(), "drizzle"),
  });
  void syncSheltersIfStale();
}
