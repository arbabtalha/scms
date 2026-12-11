import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { roleFromName, roleConfig, type Identity, type InstitutionChoice } from "@/lib/roles";
import WorkspaceShell from "@/components/workspace-shell";
import { IdentityProvider } from "@/components/identity-provider";

type MembershipRow = {
  institution_id: string;
  roles: { name?: string; display_name?: string } | null;
  institutions: { name?: string } | null;
};

export default async function WorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) redirect("/login?setup=1");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name,is_platform_admin").eq("id", user.id).maybeSingle();
  const isPlatformAdmin = Boolean(profile?.is_platform_admin);
  const { data: membershipRows } = await supabase.from("memberships").select("institution_id,roles(name,display_name),institutions(name)").eq("user_id", user.id).eq("status", "active").is("deleted_at", null);
  const memberships = (membershipRows || []) as unknown as MembershipRow[];
  const cookieStore = await cookies();
  const requestedInstitution = cookieStore.get("scms_institution")?.value;
  const activeMembership = memberships.find((item) => item.institution_id === requestedInstitution) || memberships[0];
  const roleName = activeMembership?.roles?.name;
  const role = roleFromName(roleName, isPlatformAdmin);
  if (!role) redirect("/login?access=needed");
  const institutions: InstitutionChoice[] = memberships.flatMap((item) => {
    const itemRoleName = item.roles?.name;
    const itemRole = roleFromName(itemRoleName);
    if (!itemRole || !itemRoleName) return [];
    return [{ id: item.institution_id, name: item.institutions?.name || "School workspace", roleName: itemRoleName, roleLabel: item.roles?.display_name || roleConfig[itemRole].label }];
  });
  const identity: Identity = {
    userId: user.id,
    email: user.email ?? "",
    fullName: profile?.full_name?.trim() || user.email?.split("@")[0] || "Account",
    role,
    roleLabel: role === "platform_admin" ? roleConfig.platform_admin.label : activeMembership?.roles?.display_name || roleConfig[role].label,
    institutionId: role === "platform_admin" ? undefined : activeMembership?.institution_id,
    institutionName: role === "platform_admin" ? "SCMS platform" : activeMembership?.institutions?.name || "School workspace",
    institutions,
    isPlatformAdmin
  };
  return <IdentityProvider value={identity}><WorkspaceShell identity={identity}>{children}</WorkspaceShell></IdentityProvider>;
}
