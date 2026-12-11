import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const institutionId = typeof body?.institutionId === "string" ? body.institutionId : "";
  if (!institutionId) return NextResponse.json({ error: "Select an institution." }, { status: 400 });
  // The submitted value is a request only; the signed-in user's active membership is re-checked by RLS.
  const { data: membership } = await supabase.from("memberships").select("institution_id").eq("user_id", user.id).eq("institution_id", institutionId).eq("status", "active").is("deleted_at", null).maybeSingle();
  if (!membership) return NextResponse.json({ error: "No active membership was found for this institution." }, { status: 403 });
  const cookieStore = await cookies();
  cookieStore.set("scms_institution", membership.institution_id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return NextResponse.json({ selected: true });
}
