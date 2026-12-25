import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// Read live data on every request instead of freezing it at build time
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const announcement = await prisma.announcement.findFirst({
      where: { isActive: true },
    });
    return NextResponse.json(announcement);
  } catch {
    return NextResponse.json(null);
  }
}
