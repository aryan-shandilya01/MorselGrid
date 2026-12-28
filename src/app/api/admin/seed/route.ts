import { prisma } from "@/lib/prisma";
import { handle, ok } from "@/lib/http";
import { runSeed } from "@/lib/seeder";

export const dynamic = "force-dynamic";
// Seeding runs a long sequence of inserts; allow up to 60s on Vercel.
export const maxDuration = 60;

/**
 * TEMPORARY one-off seeder endpoint.
 *
 * Why it exists: the local machine's DNS cannot resolve the Neon host, so the
 * CLI seed cannot reach Postgres. Vercel's runtime resolves Neon fine, so we
 * seed from there instead.
 *
 * Usage (after deploy) — just open the URL in a browser:
 *   GET /api/admin/seed
 *
 * ⚠️ This endpoint has NO auth and WIPES all tables before recreating demo
 * data. Delete this folder (`src/app/api/admin`) immediately after seeding.
 */
export async function GET() {
  return handle(async () => {
    const startedAt = Date.now();
    const summary = await runSeed(prisma);

    return ok({
      ok: true,
      message: "Seed complete.",
      durationMs: Date.now() - startedAt,
      counts: summary,
      demoLogins: [
        "aarav@morselgrid.com",
        "merchant@morselgrid.com",
        "rider@morselgrid.com",
        "admin@morselgrid.com",
      ],
    });
  });
}
