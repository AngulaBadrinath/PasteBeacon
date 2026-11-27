import { runDatabaseCheck } from "@/db/health-check";

async function main(): Promise<void> {
  const result = await runDatabaseCheck();
  if (result.ok) {
    console.log(result.message);
  } else {
    console.error(result.message);
  }
  process.exit(result.exitCode);
}

main().catch(() => {
  console.error("Database check failed: unexpected runtime error.");
  process.exit(1);
});
