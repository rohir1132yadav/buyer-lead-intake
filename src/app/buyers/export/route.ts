import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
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

    const buyers = await prisma.buyer.findMany({
      where,
      orderBy: { updatedAt: "desc" }
    });

    const csv = [
      // Header
      ["fullName", "email", "phone", "city", "propertyType", "bhk", "purpose", "budgetMin", "budgetMax", "timeline", "source", "notes", "tags", "status"].join(","),
      // Data rows
      ...buyers.map(b => [
        `"${b.fullName.replace(/"/g, '""')}"`,
        b.email ? `"${b.email.replace(/"/g, '""')}"` : "",
        b.phone,
        b.city,
        b.propertyType,
        b.bhk || "",
        b.purpose,
        b.budgetMin || "",
        b.budgetMax || "",
        b.timeline,
        b.source,
        b.notes ? `"${b.notes.replace(/"/g, '""')}"` : "",
        Array.isArray(b.tags) ? `"${b.tags.join(", ")}"` : "",
        b.status
      ].join(","))
    ].join("\n");

    const filename = `buyers-export-${new Date().toISOString().split('T')[0]}.csv`;

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`
      }
    });
  } catch (error) {
    console.error("Export Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
