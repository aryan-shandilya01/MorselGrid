/* eslint-disable no-console */
import { PrismaClient } from "@prisma/client";
import { runSeed } from "../src/lib/seeder";

const prisma = new PrismaClient();

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

async function main() {
  console.log("🌱 Seeding MorselGrid...");
  const summary = await runSeed(prisma);
  console.log(`  ✓ ${summary.hubs} Kitchen Hubs`);
  console.log(`  ✓ ${summary.brands} Virtual Brands`);
  console.log(`  ✓ ${summary.menuItems} Menu Items`);
  console.log(`  ✓ ${summary.vouchers} Dine-In Vouchers`);
  console.log(`  ✓ ${summary.users} Demo accounts (₹2,500 wallet each)`);
  console.log("✅ Seed complete. Demo logins: aarav@ / merchant@ / rider@ / admin@ morselgrid.com");
}
