import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const inviteableRoles = new Set(["teacher", "student", "parent", "accountant", "librarian", "transport_manager", "staff"]);

type Membership = { institution_id: string; roles: { name?: string } | null };

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRole) return NextResponse.json({ error: "Server invitation is not configured. Add the server-only service role key to the deployment environment." }, { status: 503 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("is_platform_admin").eq("id", user.id).maybeSingle();
  if (profile?.is_platform_admin) return NextResponse.json({ error: "Platform invitations require a separate institution-provisioning workflow." }, { status: 403 });

  const cookieStore = await cookies();
  const requestedInstitution = cookieStore.get("scms_institution")?.value;
  let membershipQuery = supabase.from("memberships").select("institution_id,roles(name)").eq("user_id", user.id).eq("status", "active").is("deleted_at", null);
  if (requestedInstitution) membershipQuery = membershipQuery.eq("institution_id", requestedInstitution);
  const { data: membershipRows } = await membershipQuery.limit(2);
  const memberships = (membershipRows || []) as unknown as Membership[];
  const membership = requestedInstitution ? memberships.find((item) => item.institution_id === requestedInstitution) : memberships.length === 1 ? memberships[0] : null;
  if (!membership) return NextResponse.json({ error: "Choose an active institution workspace before inviting a user." }, { status: 409 });
  if (membership.roles?.name !== "institution_admin") return NextResponse.json({ error: "Only an institution administrator can invite users." }, { status: 403 });

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const roleName = typeof body?.role === "string" ? body.role : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!inviteableRoles.has(roleName)) return NextResponse.json({ error: "That role cannot be assigned through this invitation form." }, { status: 400 });
  return sendInvite(url, serviceRole, request, email, roleName, membership.institution_id);
}

async function sendInvite(url: string, serviceRole: string, request: Request, email: string, roleName: string, institutionId: string) {
  const admin = createSupabaseClient(url, serviceRole, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: role } = await admin.from("roles").select("id").eq("name", roleName).is("institution_id", null).maybeSingle();
  if (!role) return NextResponse.json({ error: "The selected role is not configured in this project." }, { status: 400 });
  const redirectTo = new URL("/auth/callback", process.env.NEXT_PUBLIC_SITE_URL || request.url).toString();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
  if (error || !data.user) return NextResponse.json({ error: error?.message || "Invitation could not be sent." }, { status: 400 });
  const { error: membershipError } = await admin.from("memberships").insert({ user_id: data.user.id, institution_id: institutionId, role_id: role.id, status: "invited" });
  if (membershipError) return NextResponse.json({ error: "The invitation email was sent, but the school access record could not be created. Ask a platform operator to finish the assignment." }, { status: 500 });
  return NextResponse.json({ invited: true });
}
