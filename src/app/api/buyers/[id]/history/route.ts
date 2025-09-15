import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: any) {
  try {
    const { id } = params;
    
    const history = await prisma.buyerHistory.findMany({
      where: { buyerId: id },
      orderBy: { changedAt: "desc" },
      take: 10, // Limit to last 10 changes
    });

    return NextResponse.json(history);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
