import { prisma } from "@/lib/prisma";
import { fail, handle, ok } from "@/lib/http";
import type { ApiWalletTransaction } from "@/lib/types";

export const dynamic = "force-dynamic";

/** GET /api/wallet?userId= — balance summary + full atomic ledger history. */
export async function GET(request: Request) {
  return handle(async () => {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) return fail("userId is required");

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { walletTransactions: { orderBy: { createdAt: "desc" }, take: 100 } },
    });
    if (!user) return fail("User not found", 404);

    const transactions: ApiWalletTransaction[] = user.walletTransactions.map((t) => ({
      id: t.id,
      amount: t.amount,
      type: t.type,
      category: t.category,
      description: t.description,
      balanceAfter: t.balanceAfter,
      orderId: t.orderId,
      voucherCode: t.voucherCode,
      createdAt: t.createdAt.toISOString(),
    }));

    const credits = transactions.filter((t) => t.type === "CREDIT").reduce((s, t) => s + t.amount, 0);
    const debits = transactions.filter((t) => t.type === "DEBIT").reduce((s, t) => s + t.amount, 0);

    return ok({
      userId: user.id,
      name: user.name,
      walletBalance: user.walletBalance,
      loyaltyPoints: user.loyaltyPoints,
      lifetimeCredits: credits,
      lifetimeDebits: debits,
      transactions,
    });
  });
}
