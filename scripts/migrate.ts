import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";
import { getMigrationDatabaseUrl } from "@/lib/env";

async function runMigrations(): Promise<void> {
  const databaseUrl = getMigrationDatabaseUrl();

  if (!databaseUrl) {
    console.log(
      "Skipping database migrations: neither DATABASE_URL_UNPOOLED nor DATABASE_URL is configured.",
    );
    return;
  }

  const sql = neon(databaseUrl);
  const db = drizzle({ client: sql });

  console.log("Applying Drizzle migrations from src/db/migrations...");
  await migrate(db, { migrationsFolder: "./src/db/migrations" });
  console.log("Database migrations completed.");
}

runMigrations().catch(() => {
  console.error("Migration failed: unable to apply database migrations.");
  process.exit(1);
});
