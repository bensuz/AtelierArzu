import postgres from "postgres";
import { syncInbox } from "../lib/contact/inbox.ts";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, connect_timeout: 5 });
try {
  const counts = await syncInbox(sql);
  console.log("INBOX", counts);
  if (counts.failed || counts.review) process.exitCode = 1;
} catch {
  console.error("INBOX sync failed. Check approval flags, credentials and database access.");
  process.exitCode = 1;
} finally {
  await sql.end();
}
