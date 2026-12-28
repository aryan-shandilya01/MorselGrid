import { prisma } from "@/lib/prisma";
import { fail, handle, ok } from "@/lib/http";
import { PRICING } from "@/lib/constants";

export const dynamic = "force-dynamic";

type RedeemBody = { code?: string; merchantId?: string };

/**
 * POST /api/vouchers/redeem
 * Merchant terminal endpoint. Validates a MAG-XXXX code, blocks double
 * redemption, settles the payout to the merchant wallet and drops instant
 * cashback into the customer's wallet — all atomically.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const body = (await request.json()) as RedeemBody;
    const rawCode = (body.code ?? "").trim().toUpperCase();
    if (!rawCode) return fail("Enter a voucher code");

    const normalised = rawCode.startsWith("MAG-") ? rawCode : `MAG-${rawCode.replace(/^MAG-?/, "")}`;

    const purchased = await prisma.purchasedVoucher.findUnique({
      where: { code: normalised },
      include: { voucher: true },
    });

    if (!purchased) return fail(`No voucher found for code ${normalised}`, 404);
    if (purchased.isRedeemed) {
      return fail(
        `Voucher ${normalised} was already redeemed on ${
          purchased.redeemedAt ? purchased.redeemedAt.toLocaleString("en-IN") : "an earlier date"
        }.`,
        409,
      );
    }
    if (purchased.expiresAt.getTime() < Date.now()) {
      return fail(`Voucher ${normalised} expired on ${purchased.expiresAt.toLocaleDateString("en-IN")}`, 410);
    }

    const cashback = Math.max(1, Math.round((purchased.faceValue * purchased.voucher.cashbackPercent) / 100));
    const platformCut = Math.round((purchased.paidAmount * PRICING.MERCHANT_SETTLEMENT_PERCENT) / 100);
    const settlement = Math.max(0, purchased.paidAmount - platformCut);

    const merchant = body.merchantId
      ? await prisma.user.findUnique({ where: { id: body.merchantId } })
      : null;

    const result = await prisma.$transaction(async (tx) => {
      const redeemed = await tx.purchasedVoucher.update({
        where: { id: purchased.id },
        data: { isRedeemed: true, redeemedAt: new Date() },
        include: { voucher: true, user: { select: { id: true, name: true, walletBalance: true } } },
      });

      // Instant customer cashback reward.
      const customer = await tx.user.update({
        where: { id: purchased.userId },
        data: {
          walletBalance: { increment: cashback },
          loyaltyPoints: { increment: 25 },
        },
      });
      await tx.walletTransaction.create({
        data: {
          userId: purchased.userId,
          amount: cashback,
          type: "CREDIT",
          category: "VOUCHER_CASHBACK",
          description: `Instant cashback on ${normalised} @ ${purchased.voucher.vendorName}`,
          balanceAfter: customer.walletBalance,
          voucherCode: normalised,
        },
      });

      // Merchant settlement payout.
      if (merchant) {
        const updatedMerchant = await tx.user.update({
          where: { id: merchant.id },
          data: { walletBalance: { increment: settlement } },
        });
        await tx.walletTransaction.create({
          data: {
            userId: merchant.id,
            amount: settlement,
            type: "CREDIT",
            category: "MERCHANT_SETTLEMENT",
            description: `Settlement for ${normalised} @ ${purchased.voucher.vendorName}`,
            balanceAfter: updatedMerchant.walletBalance,
            voucherCode: normalised,
          },
        });
      }

      return redeemed;
    });

    return ok({
      success: true,
      message: `Voucher ${normalised} redeemed successfully`,
      code: result.code,
      vendorName: result.voucher.vendorName,
      faceValue: result.faceValue,
      paidAmount: result.paidAmount,
      customerName: result.user.name,
      customerCashback: cashback,
      merchantSettlement: settlement,
      platformFee: platformCut,
      redeemedAt: (result.redeemedAt as Date).toISOString(),
    });
  });
}
