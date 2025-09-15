// src/app/api/auth/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";

export async function POST(req: Request) {
  const { email } = await req.json();
  // For demo create a random user id (in real app link to actual user)
  const id = randomUUID();
  const res = NextResponse.json({ ok: true, id });
  // set cookie
  res.cookies.set("demoUserId", id, { path: "/", httpOnly: true });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("demoUserId", "", { path: "/", maxAge: 0 });
  return res;
}
