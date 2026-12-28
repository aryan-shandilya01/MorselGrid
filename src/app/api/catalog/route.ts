import { prisma } from "@/lib/prisma";
import { handle, ok } from "@/lib/http";
import type { ApiCatalog, ApiVoucher } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Unified catalog feed: every Kitchen Hub with its Virtual Brands + Menu Items,
 * plus the Magicpin dine-in voucher marketplace.
 */
export async function GET() {
  return handle(async () => {
    const [hubs, vouchers] = await Promise.all([
      prisma.kitchenHub.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        include: {
          brands: {
            where: { isActive: true },
            orderBy: { rating: "desc" },
            include: {
              menuItems: {
                where: { isAvailable: true },
                orderBy: [{ isBestseller: "desc" }, { price: "asc" }],
              },
            },
          },
        },
      }),
      prisma.dineInVoucher.findMany({
        where: { isActive: true },
        orderBy: { discountPercent: "desc" },
      }),
    ]);

    const payload: ApiCatalog = {
      hubs: hubs.map((hub) => ({
        id: hub.id,
        name: hub.name,
        address: hub.address,
        city: hub.city,
        latitude: hub.latitude,
        longitude: hub.longitude,
        prepSlaMinutes: hub.prepSlaMinutes,
        hygieneScore: hub.hygieneScore,
        image: hub.image,
        brands: hub.brands.map((brand) => ({
          id: brand.id,
          name: brand.name,
          tagline: brand.tagline,
          cuisine: brand.cuisine,
          description: brand.description,
          image: brand.image,
          rating: brand.rating,
          ratingCount: brand.ratingCount,
          hygieneScore: brand.hygieneScore,
          temperatureTag: brand.temperatureTag,
          kitchenHubId: brand.kitchenHubId,
          menuItems: brand.menuItems.map((item) => ({
            id: item.id,
            name: item.name,
            description: item.description,
            category: item.category,
            price: item.price,
            prepMinutes: item.prepMinutes,
            isVeg: item.isVeg,
            temperatureTag: item.temperatureTag,
            image: item.image,
            calories: item.calories,
            spiceLevel: item.spiceLevel,
            isBestseller: item.isBestseller,
            isAvailable: item.isAvailable,
            brandId: item.brandId,
          })),
        })),
      })),
      vouchers: vouchers.map(
        (v): ApiVoucher => ({
          id: v.id,
          title: v.title,
          vendorName: v.vendorName,
          vendorType: v.vendorType,
          description: v.description,
          image: v.image,
          city: v.city,
          locality: v.locality,
          faceValue: v.faceValue,
          discountedPrice: v.discountedPrice,
          discountPercent: v.discountPercent,
          cashbackPercent: v.cashbackPercent,
          expiryDate: v.expiryDate.toISOString(),
          terms: v.terms,
          kitchenHubId: v.kitchenHubId,
        }),
      ),
    };

    return ok(payload);
  });
}
