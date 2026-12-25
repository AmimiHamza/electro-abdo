import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

/**
 * Guard for admin and write API handlers.
 * Returns a 401 response when there is no admin session, otherwise null.
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  const session = await getServerSession(authOptions);
  if (session) return null;
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
