// src/app/api/buyers/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buyerCreateSchema } from "@/validators/buyer";
import { auth } from "@/lib/auth";

export async function GET(req: Request, { params }: any) {
  const { id } = params;
  const b = await prisma.buyer.findUnique({ where: { id } });
  if (!b) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(b);
}

export async function PUT(req: Request, { params }: any) {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = params;
  const body = await req.json();
  // validate server side (you can reuse buyerCreateSchema for properties)
  const parsed = buyerCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const existing = await prisma.buyer.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (existing.ownerId !== session.user?.id && session.user?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // concurrency: require client to send updatedAt to compare (implement on client)
  if (body.updatedAt && existing.updatedAt.toISOString() !== body.updatedAt) {
    return NextResponse.json({ error: "Record changed, please refresh" }, { status: 409 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const u = await tx.buyer.update({ where: { id }, data: { ...parsed.data } });
    await tx.buyerHistory.create({ data: { buyerId: id, changedBy: session.user?.id || "unknown", diff: { before: existing, after: u } } });
    return u;
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: any) {
  const session = await auth(); if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = params;
  const existing = await prisma.buyer.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (existing.ownerId !== session.user?.id && session.user?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.buyer.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
