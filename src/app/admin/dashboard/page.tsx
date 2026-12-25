import { prisma } from "@/lib/prisma";
import { runningOfferWhere } from "@/lib/offers";
import { DashboardClient } from "./DashboardClient";

// Read live data on every request instead of freezing it at build time
export const dynamic = "force-dynamic";

async function getStats() {
  const [totalProducts, activeOffers, totalCategories, viewsAgg, recentLogs] = await Promise.all([
    prisma.product.count(),
    prisma.offer.count({ where: runningOfferWhere() }),
    prisma.category.count(),
    prisma.product.aggregate({ _sum: { viewCount: true } }),
    prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  return {
    totalProducts,
    activeOffers,
    totalCategories,
    totalViews: viewsAgg._sum.viewCount ?? 0,
    recentLogs: recentLogs.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
    })),
  };
}

export default async function DashboardPage() {
  const stats = await getStats().catch(() => ({
    totalProducts: 0,
    activeOffers: 0,
    totalCategories: 0,
    totalViews: 0,
    recentLogs: [],
  }));

  return <DashboardClient stats={stats} />;
}
