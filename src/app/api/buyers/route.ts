// src/app/api/buyers/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buyerCreateSchema } from "@/validators/buyer";
import { checkRateLimit } from "@/lib/rateLimmit";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const page = Number(url.searchParams.get("page") || "1");
    const pageSize = Number(url.searchParams.get("pageSize") || "10");
    const search = url.searchParams.get("search") || undefined;
    const city = url.searchParams.get("city") || undefined;
    const propertyType = url.searchParams.get("propertyType") || undefined;
    const status = url.searchParams.get("status") || undefined;
    const timeline = url.searchParams.get("timeline") || undefined;
    
    const where: any = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    if (city) {
      where.city = city;
    }

    if (propertyType) {
      where.propertyType = propertyType;
    }

    if (status) {
      where.status = status;
    }

    if (timeline) {
      where.timeline = timeline;
    }

    const items = await prisma.buyer.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    const total = await prisma.buyer.count({ where });

    return NextResponse.json({ items, total, page, pageSize });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Rate limiting
    const rateLimit = checkRateLimit(session.user?.email || "unknown");
    if (!rateLimit.ok) {
      return NextResponse.json(
        { message: "Too many requests" },
        { status: 429 }
      );
    }

    const json = await req.json();
    const data = buyerCreateSchema.parse(json);

    const buyer = await prisma.buyer.create({
      data: {
        ...data,
        budgetMin: data.budgetMin || null,
        budgetMax: data.budgetMax || null,
        notes: data.notes || null,
        ownerId: session.user?.id || "unknown",
      },
    });

    return NextResponse.json(buyer);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
