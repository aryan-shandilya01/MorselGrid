import { prisma } from "@/lib/prisma";
import { fail, handle, ok } from "@/lib/http";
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
 * Usage (after deploy):
 *   GET  /api/admin/seed?secret=YOUR_SEED_SECRET
 *   POST /api/admin/seed           (header: x-seed-secret: YOUR_SEED_SECRET)
 *
 * Auth: requires the `SEED_SECRET` env var in Vercel. If it is unset the route
 * refuses to run. The seed WIPES all tables and recreates demo data.
 *
 * ⚠️ Delete this folder (`src/app/api/admin`) once seeding is done.
 */
function authorized(request: Request): boolean {
  const secret = process.env.SEED_SECRET;
  if (!secret) return false;
  const { searchParams } = new URL(request.url);
  const provided = request.headers.get("x-seed-secret") ?? searchParams.get("secret");
  return provided === secret;
}

async function seed(request: Request) {
  return handle(async () => {
    if (!process.env.SEED_SECRET) {
      return fail("SEED_SECRET is not configured. Set it in the environment first.", 403);
    }
    if (!authorized(request)) return fail("Invalid or missing seed secret.", 401);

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

export async function GET(request: Request) {
  return seed(request);
}

export async function POST(request: Request) {
  return seed(request);
}
