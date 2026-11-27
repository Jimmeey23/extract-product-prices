import { db } from "@/db";
import { syncLogs } from "@/db/schema";
import { desc } from "drizzle-orm";
import { syncKikiCatalog } from "@/lib/kiki-sync";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const logs = await db
      .select()
      .from(syncLogs)
      .orderBy(desc(syncLogs.createdAt))
      .limit(5);
    return Response.json({ logs });
  } catch (err) {
    console.error("GET /api/sync error:", err);
    return Response.json({ error: "Failed to read sync logs" }, { status: 500 });
  }
}

export async function POST() {
  try {
    const result = await syncKikiCatalog();
    return Response.json(result);
  } catch (err) {
    console.error("POST /api/sync error:", err);
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to sync from kikibyishikaagrawal.com",
      },
      { status: 500 }
    );
  }
}
