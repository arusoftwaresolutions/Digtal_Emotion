import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "yelebe",
    version: "3.0.0",
    auth: "supabase",
    time: new Date().toISOString(),
  });
}
