import { prisma } from "@/lib/prisma";
import { handle, ok } from "@/lib/http";
import type { ApiPurchasedVoucher } from "@/lib/types";

export const dynamic = "force-dynamic";

/** GET /api/vouchers/mine?userId= — the customer's voucher vault. */
export async function GET(request: Request) {
  return handle(async () => {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) return ok([] as ApiPurchasedVoucher[]);

    const records = await prisma.purchasedVoucher.findMany({
      where: { userId },
      include: { voucher: true },
      orderBy: { purchasedAt: "desc" },
    });

    const payload: ApiPurchasedVoucher[] = records.map((r) => ({
      id: r.id,
      code: r.code,
      faceValue: r.faceValue,
      paidAmount: r.paidAmount,
      isRedeemed: r.isRedeemed,
      redeemedAt: r.redeemedAt ? r.redeemedAt.toISOString() : null,
      purchasedAt: r.purchasedAt.toISOString(),
      expiresAt: r.expiresAt.toISOString(),
      voucher: {
        id: r.voucher.id,
        title: r.voucher.title,
        vendorName: r.voucher.vendorName,
        vendorType: r.voucher.vendorType,
        description: r.voucher.description,
        image: r.voucher.image,
        city: r.voucher.city,
        locality: r.voucher.locality,
        faceValue: r.voucher.faceValue,
        discountedPrice: r.voucher.discountedPrice,
        discountPercent: r.voucher.discountPercent,
        cashbackPercent: r.voucher.cashbackPercent,
        expiryDate: r.voucher.expiryDate.toISOString(),
        terms: r.voucher.terms,
        kitchenHubId: r.voucher.kitchenHubId,
      },
    }));

    return ok(payload);
  });
}
