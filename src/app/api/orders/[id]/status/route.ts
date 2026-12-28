import { prisma } from "@/lib/prisma";
import { fail, handle, ok } from "@/lib/http";
import { orderInclude, serializeOrder } from "@/lib/serialize";
import { KITCHEN_NEXT, ORDER_FLOW, PRICING, RIDER_NEXT } from "@/lib/constants";

export const dynamic = "force-dynamic";

type StatusBody = {
  status?: string;
  riderId?: string;
  /** Set by the rider portal when claiming an unassigned gig. */
  acceptAsRiderId?: string;
};

const VALID_STATUSES = new Set<string>([...ORDER_FLOW, "CANCELLED"]);

/**
 * PATCH /api/orders/[id]/status
 * Advances the Domino's-model pipeline. When the order lands on DELIVERED the
 * 30-minute SLA verdict is evaluated: a late delivery atomically credits
 * ₹100 to the customer wallet, writes a LATE_REFUND ledger row and flags
 * `isLateRefunded` so the credit can never be issued twice.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const { id } = await params;
    const body = (await request.json()) as StatusBody;

    const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
    if (!order) return fail("Order not found", 404);
    if (order.status === "CANCELLED") return fail("Cancelled orders cannot be progressed", 409);

    // Rider claiming an open gig.
    if (body.acceptAsRiderId) {
      if (order.riderId && order.riderId !== body.acceptAsRiderId) {
        return fail("This gig has already been claimed by another rider", 409);
      }
      const rider = await prisma.user.findUnique({ where: { id: body.acceptAsRiderId } });
      if (!rider || rider.role !== "RIDER") return fail("Invalid rider", 400);

      const updated = await prisma.order.update({
        where: { id },
        data: { riderId: body.acceptAsRiderId, status: "RIDER_ASSIGNED" },
        include: orderInclude,
      });
      return ok(serializeOrder(updated));
    }

    const next = body.status;
    if (!next || !VALID_STATUSES.has(next)) {
      return fail(`Invalid status. Expected one of: ${[...VALID_STATUSES].join(", ")}`);
    }
    if (next === order.status) return ok(serializeOrder(order));

    // Guard against illegal jumps: only the immediate next stage can be forced.
    const legalNext = [KITCHEN_NEXT[order.status], RIDER_NEXT[order.status]].filter(Boolean) as string[];
    const isRiderOverride = next === "OUT_FOR_DELIVERY" || next === "DELIVERED";
    if (!legalNext.includes(next) && !(isRiderOverride && order.riderId)) {
      return fail(`Cannot move from ${order.status} to ${next}`, 409);
    }
    if ((next === "OUT_FOR_DELIVERY" || next === "DELIVERED") && !order.riderId) {
      return fail("Assign a rider before advancing delivery stages", 409);
    }

    // -------------------- 30-Minute SLA Countdown Engine --------------------
    if (next === "DELIVERED") {
      const deliveredAt = new Date();
      const isLate = deliveredAt.getTime() > order.slaDeadline.getTime();
      const alreadyRefunded = order.isLateRefunded;

      const result = await prisma.$transaction(async (tx) => {
        const updated = await tx.order.update({
          where: { id },
          data: {
            status: "DELIVERED",
            deliveredAt,
            cashbackEarned: order.cashbackEarned,
            isLateRefunded: isLate ? true : alreadyRefunded,
            lateRefundAmount: isLate ? PRICING.LATE_REFUND_AMOUNT : order.lateRefundAmount,
          },
          include: orderInclude,
        });

        if (isLate && !alreadyRefunded) {
          const customer = await tx.user.update({
            where: { id: order.userId },
            data: {
              walletBalance: { increment: PRICING.LATE_REFUND_AMOUNT },
              loyaltyPoints: { increment: 50 },
            },
          });
          await tx.walletTransaction.create({
            data: {
              userId: order.userId,
              amount: PRICING.LATE_REFUND_AMOUNT,
              type: "CREDIT",
              category: "LATE_REFUND",
              description: `30-Min SLA breached on ${order.orderNumber} — goodwill credit`,
              balanceAfter: customer.walletBalance,
              orderId: order.id,
            },
          });
        }

        // Standard on-time delivery cashback is credited once at delivery too.
        if (!isLate && order.cashbackEarned > 0) {
          const customer = await tx.user.update({
            where: { id: order.userId },
            data: { walletBalance: { increment: order.cashbackEarned } },
          });
          await tx.walletTransaction.create({
            data: {
              userId: order.userId,
              amount: order.cashbackEarned,
              type: "CREDIT",
              category: "CASHBACK",
              description: `Express delivery cashback on ${order.orderNumber}`,
              balanceAfter: customer.walletBalance,
              orderId: order.id,
            },
          });
        }

        return { updated, isLate, credited: isLate && !alreadyRefunded };
      });

      return ok({
        ...serializeOrder(result.updated),
        slaVerdict: {
          breached: result.isLate,
          creditedAmount: result.isLate ? PRICING.LATE_REFUND_AMOUNT : 0,
          creditedNow: result.credited,
        },
      });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: next,
        ...(body.riderId ? { riderId: body.riderId } : {}),
      },
      include: orderInclude,
    });

    return ok(serializeOrder(updated));
  });
}
