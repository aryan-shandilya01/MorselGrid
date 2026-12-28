import { prisma } from "@/lib/prisma";
import { fail, handle, ok } from "@/lib/http";
import { generateVoucherCode } from "@/lib/serialize";
import type { ApiPurchasedVoucher } from "@/lib/types";

export const dynamic = "force-dynamic";

type BuyBody = { userId?: string; voucherId?: string };

/**
 * POST /api/vouchers/buy
 * Atomic Magicpin purchase: debit wallet, mint a unique MAG-XXXX code and
 * persist the PurchasedVoucher — all inside one transaction so a wallet debit
 * can never exist without its voucher.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const { userId, voucherId } = (await request.json()) as BuyBody;
    if (!userId || !voucherId) return fail("userId and voucherId are required");

    const [user, voucher] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.dineInVoucher.findUnique({ where: { id: voucherId } }),
    ]);
    if (!user) return fail("User not found", 404);
    if (!voucher || !voucher.isActive) return fail("Voucher is not available", 404);
    if (user.walletBalance < voucher.discountedPrice) {
      return fail(
        `Insufficient wallet balance. This voucher costs ₹${voucher.discountedPrice} but your wallet has ₹${user.walletBalance}.`,
        402,
      );
    }

    const purchased = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: { walletBalance: { decrement: voucher.discountedPrice } },
      });

      // Retry on the (astronomically unlikely) code collision.
      let code = generateVoucherCode();
      for (let attempt = 0; attempt < 6; attempt++) {
        const clash = await tx.purchasedVoucher.findUnique({ where: { code } });
        if (!clash) break;
        code = generateVoucherCode();
      }

      const record = await tx.purchasedVoucher.create({
        data: {
          code,
          userId,
          voucherId,
          faceValue: voucher.faceValue,
          paidAmount: voucher.discountedPrice,
          expiresAt: voucher.expiryDate,
        },
        include: { voucher: true },
      });

      await tx.walletTransaction.create({
        data: {
          userId,
          amount: voucher.discountedPrice,
          type: "DEBIT",
          category: "VOUCHER_PURCHASE",
          description: `Bought ${voucher.vendorName} voucher (${code})`,
          balanceAfter: updatedUser.walletBalance,
          voucherCode: code,
        },
      });

      return record;
    });

    const payload: ApiPurchasedVoucher = {
      id: purchased.id,
      code: purchased.code,
      faceValue: purchased.faceValue,
      paidAmount: purchased.paidAmount,
      isRedeemed: purchased.isRedeemed,
      redeemedAt: purchased.redeemedAt ? purchased.redeemedAt.toISOString() : null,
      purchasedAt: purchased.purchasedAt.toISOString(),
      expiresAt: purchased.expiresAt.toISOString(),
      voucher: {
        id: purchased.voucher.id,
        title: purchased.voucher.title,
        vendorName: purchased.voucher.vendorName,
        vendorType: purchased.voucher.vendorType,
        description: purchased.voucher.description,
        image: purchased.voucher.image,
        city: purchased.voucher.city,
        locality: purchased.voucher.locality,
        faceValue: purchased.voucher.faceValue,
        discountedPrice: purchased.voucher.discountedPrice,
        discountPercent: purchased.voucher.discountPercent,
        cashbackPercent: purchased.voucher.cashbackPercent,
        expiryDate: purchased.voucher.expiryDate.toISOString(),
        terms: purchased.voucher.terms,
        kitchenHubId: purchased.voucher.kitchenHubId,
      },
    };

    return ok(payload, 201);
  });
}
