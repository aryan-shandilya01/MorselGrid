import { prisma } from "@/lib/prisma";
import { handle, ok } from "@/lib/http";
import type { ApiUser } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Demo identity directory — powers the global role switcher. */
export async function GET() {
  return handle(async () => {
    const users = await prisma.user.findMany({ orderBy: { role: "asc" } });
    const payload: ApiUser[] = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      avatar: u.avatar,
      walletBalance: u.walletBalance,
      loyaltyPoints: u.loyaltyPoints,
      hubId: u.hubId,
    }));
    return ok(payload);
  });
}
