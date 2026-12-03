import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!supabase) {
    return NextResponse.json({ ok: true, mode: "local" });
  }

  const { data, error } = await supabase
    .from("cycles")
    .select("id, number, status")
    .limit(1);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    checkedAt: new Date().toISOString(),
    activeCyclesSample: data?.length || 0,
  });
}
