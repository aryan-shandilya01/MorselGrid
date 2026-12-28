import { prisma } from "@/lib/prisma";
import { fail, handle, ok } from "@/lib/http";
import { orderInclude, serializeOrder } from "@/lib/serialize";

export const dynamic = "force-dynamic";

/** GET /api/orders/[id] — single order with hub + rider + customer context. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const { id } = await params;
    const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
    if (!order) return fail("Order not found", 404);
    return ok(serializeOrder(order));
  });
}
