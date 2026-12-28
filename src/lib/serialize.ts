import type { ApiOrder, ApiOrderItem } from "./types";

type OrderWithRelations = {
  id: string;
  orderNumber: string;
  userId: string;
  kitchenHubId: string;
  riderId: string | null;
  status: string;
  itemsJson: string;
  itemTotal: number;
  deliveryFee: number;
  discountApplied: number;
  cashbackEarned: number;
  totalAmount: number;
  distanceKm: number;
  surgeMultiplier: number;
  multiBrandCount: number;
  deliveryAddress: string;
  placedAt: Date;
  slaDeadline: Date;
  deliveredAt: Date | null;
  isLateRefunded: boolean;
  lateRefundAmount: number;
  hub?: { id: string; name: string; address: string; city: string; latitude: number; longitude: number } | null;
  rider?: { id: string; name: string; phone: string | null; avatar: string | null } | null;
  user?: { id: string; name: string; phone: string | null; avatar: string | null } | null;
};

/** Safely decode the JSON line-item payload persisted on the order row. */
export function parseOrderItems(itemsJson: string): ApiOrderItem[] {
  try {
    const parsed = JSON.parse(itemsJson);
    return Array.isArray(parsed) ? (parsed as ApiOrderItem[]) : [];
  } catch {
    return [];
  }
}

export function serializeOrder(order: OrderWithRelations): ApiOrder {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    kitchenHubId: order.kitchenHubId,
    riderId: order.riderId,
    status: order.status,
    items: parseOrderItems(order.itemsJson),
    itemTotal: order.itemTotal,
    deliveryFee: order.deliveryFee,
    discountApplied: order.discountApplied,
    cashbackEarned: order.cashbackEarned,
    totalAmount: order.totalAmount,
    distanceKm: order.distanceKm,
    surgeMultiplier: order.surgeMultiplier,
    multiBrandCount: order.multiBrandCount,
    deliveryAddress: order.deliveryAddress,
    placedAt: order.placedAt.toISOString(),
    slaDeadline: order.slaDeadline.toISOString(),
    deliveredAt: order.deliveredAt ? order.deliveredAt.toISOString() : null,
    isLateRefunded: order.isLateRefunded,
    lateRefundAmount: order.lateRefundAmount,
    hub: order.hub ?? undefined,
    rider: order.rider ?? null,
    customer: order.user ?? undefined,
  };
}

/** Relation shape that must be requested from Prisma for serializeOrder to be complete. */
export const orderInclude = {
  hub: { select: { id: true, name: true, address: true, city: true, latitude: true, longitude: true } },
  rider: { select: { id: true, name: true, phone: true, avatar: true } },
  user: { select: { id: true, name: true, phone: true, avatar: true } },
} as const;

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I/O/0/1 ambiguity

/** Cryptographically-random MAG-XXXX redemption code (8 characters total). */
export function generateVoucherCode(): string {
  let body = "";
  const bytes = new Uint32Array(4);
  globalThis.crypto.getRandomValues(bytes);
  for (let i = 0; i < 4; i++) body += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return `MAG-${body}`;
}

export function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.floor(Math.random() * 900 + 100);
  return `MG-${stamp}${rand}`;
}
