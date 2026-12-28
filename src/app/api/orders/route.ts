import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { fail, handle, ok } from "@/lib/http";
import { generateOrderNumber, orderInclude, serializeOrder } from "@/lib/serialize";
import {
  computeDeliveryFee,
  computeDistanceKm,
  computeMultiBrandSavings,
  computeOrderCashback,
  getSurgeMultiplier,
  type ApiOrderItem,
} from "@/lib/types";
import { PRICING } from "@/lib/constants";

export const dynamic = "force-dynamic";

type CreateOrderBody = {
  userId?: string;
  items?: Array<{ menuItemId: string; quantity: number }>;
  deliveryAddress?: string;
};

/**
 * GET /api/orders
 * Flexible query surface for all four portals:
 *   ?userId=   -> customer order history
 *   ?riderId=  -> rider's accepted gigs
 *   ?hubId=    -> merchant KDS board
 *   ?open=true -> unassigned gigs ready for pickup (rider pool)
 */
export async function GET(request: Request) {
  return handle(async () => {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const riderId = searchParams.get("riderId");
    const hubId = searchParams.get("hubId");
    const open = searchParams.get("open") === "true";
    const limit = Math.min(Number(searchParams.get("limit") ?? 50) || 50, 200);

    const where: Prisma.OrderWhereInput = {};
    if (userId) where.userId = userId;
    if (riderId) where.riderId = riderId;
    if (hubId) where.kitchenHubId = hubId;
    if (open) {
      // Gigs awaiting a partner: food is packed / nearly packed and no rider yet.
      where.riderId = null;
      where.status = { in: ["QUALITY_CHECK", "RIDER_ASSIGNED"] };
    }

    const orders = await prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { placedAt: "desc" },
      take: limit,
    });

    return ok(orders.map(serializeOrder));
  });
}

/**
 * POST /api/orders
 * Validates the EatSure multi-brand cart rule (every line must belong to ONE
 * KitchenHub), prices the basket server-side, then atomically debits the wallet
 * and writes the order + ledger row in a single transaction.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const body = (await request.json()) as CreateOrderBody;
    const { userId, items, deliveryAddress } = body;

    if (!userId) return fail("userId is required");
    if (!items || items.length === 0) return fail("Cart is empty");
    if (!deliveryAddress || !deliveryAddress.trim()) return fail("deliveryAddress is required");

    // Normalise quantities and merge duplicate lines for the same dish.
    const merged = new Map<string, number>();
    for (const line of items) {
      if (!line?.menuItemId) return fail("Every cart line needs a menuItemId");
      const qty = Math.max(1, Math.floor(Number(line.quantity) || 1));
      merged.set(line.menuItemId, (merged.get(line.menuItemId) ?? 0) + qty);
    }

    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: [...merged.keys()] } },
      include: { brand: { include: { kitchenHub: true } } },
    });

    if (menuItems.length !== merged.size) {
      return fail("One or more dishes are no longer available");
    }

    // --- Multi-brand rule: single KitchenHub per order -----------------------
    const hubIds = new Set(menuItems.map((m) => m.brand.kitchenHubId));
    if (hubIds.size > 1) {
      return fail(
        "Multi-brand carts must originate from a single Kitchen Hub. Remove items from the other hub to continue.",
        409,
      );
    }
    const kitchenHubId = [...hubIds][0];
    const hub = menuItems[0].brand.kitchenHub;

    const orderItems: ApiOrderItem[] = menuItems.map((item) => ({
      menuItemId: item.id,
      name: item.name,
      brandId: item.brandId,
      brandName: item.brand.name,
      price: item.price,
      quantity: merged.get(item.id) ?? 1,
      isVeg: item.isVeg,
      temperatureTag: item.temperatureTag,
      image: item.image,
    }));

    const brandCount = new Set(orderItems.map((i) => i.brandId)).size;
    const itemTotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const distanceKm = computeDistanceKm(kitchenHubId, deliveryAddress);
    const surge = getSurgeMultiplier();
    const deliveryFee = computeDeliveryFee(distanceKm, surge.multiplier);
    const discountApplied = computeMultiBrandSavings(itemTotal, brandCount);
    const cashbackEarned = computeOrderCashback(itemTotal);
    const totalAmount = Math.max(0, itemTotal - discountApplied + deliveryFee);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return fail("User not found", 404);
    if (user.walletBalance < totalAmount) {
      return fail(
        `Insufficient wallet balance. Order total is ₹${totalAmount} but your wallet has ₹${user.walletBalance}.`,
        402,
      );
    }

    const now = new Date();
    const slaDeadline = new Date(now.getTime() + PRICING.SLA_MINUTES * 60 * 1000);

    // --- Atomic: wallet debit + order creation + ledger entry ---------------
    const order = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          walletBalance: { decrement: totalAmount },
          loyaltyPoints: { increment: Math.floor(itemTotal / 20) },
        },
      });

      const created = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId,
          kitchenHubId,
          status: "ORDER_PLACED",
          itemsJson: JSON.stringify(orderItems),
          itemTotal,
          deliveryFee,
          discountApplied,
          cashbackEarned,
          totalAmount,
          distanceKm,
          surgeMultiplier: surge.multiplier,
          multiBrandCount: brandCount,
          deliveryAddress: deliveryAddress.trim(),
          placedAt: now,
          slaDeadline,
        },
        include: orderInclude,
      });

      await tx.walletTransaction.create({
        data: {
          userId,
          amount: totalAmount,
          type: "DEBIT",
          category: "ORDER_PAYMENT",
          description: `${brandCount > 1 ? "Multi-brand" : ""} order ${created.orderNumber} · ${hub.name}`,
          balanceAfter: updatedUser.walletBalance,
          orderId: created.id,
        },
      });

      return created;
    });

    return ok(serializeOrder(order), 201);
  });
}
