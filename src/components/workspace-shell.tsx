"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Identity } from "@/lib/roles";
import { roleConfig } from "@/lib/roles";
import { createClient } from "@/lib/supabase/browser";

export default function WorkspaceShell({ identity, children }: { identity: Identity; children: React.ReactNode }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switchError, setSwitchError] = useState("");
  const activeSection = pathname === "/dashboard" ? search.get("section") || "overview" : "overview";
  const config = roleConfig[identity.role];
  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }
  async function switchInstitution(institutionId: string) {
    setSwitchError("");
    const response = await fetch("/api/workspace/active-institution", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ institutionId }) });
    if (!response.ok) { setSwitchError("This workspace could not be selected."); return; }
    setMobileOpen(false);
    router.refresh();
  }
  return <div className="app-frame">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <Link href="/dashboard" className="brand-lockup sidebar-brand" onClick={() => setMobileOpen(false)}>
        <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36"><path d="M5 14.5 18 6l13 8.5v15H5z"/><path d="M12 29V17h12v12M15 21h2m3 0h2M18 6v6"/></svg></span>
        <span><strong>SCMS</strong><small>School management</small></span>
      </Link>
      <div className="workspace-scope"><label className="scope-label" htmlFor="institution-scope">Workspace</label>{!identity.isPlatformAdmin && identity.institutions.length > 1 ? <select id="institution-scope" className="scope-select" value={identity.institutionId} onChange={(event) => void switchInstitution(event.target.value)} aria-label="Active institution">{identity.institutions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select> : <strong>{identity.institutionName}</strong>}<span className="role-line">{identity.roleLabel}</span>{switchError && <span className="scope-error" role="alert">{switchError}</span>}</div>
      <nav aria-label="Main navigation" className="main-nav">
        <span className="nav-caption">Records</span>
        {config.nav.map((item) => <Link key={item.id} href={item.id === "overview" ? "/dashboard" : `/dashboard?section=${item.id}`} aria-current={activeSection === item.id ? "page" : undefined} className={`nav-link ${activeSection === item.id ? "nav-link-current" : ""}`} onClick={() => setMobileOpen(false)}>
          <img src={`/icons/${item.icon}.svg`} alt="" width="17" height="17" /> <span>{item.label}</span>
        </Link>)}
      </nav>
      <div className="sidebar-bottom"><div className="sidebar-edition">Academic records, kept in order.</div><button className="sidebar-help" type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>Account details <span aria-hidden="true">{menuOpen ? "−" : "+"}</span></button>
        {menuOpen && <div className="account-popover"><strong>{identity.fullName}</strong><span>{identity.email}</span><button type="button" onClick={signOut}><img src="/icons/box-arrow-right.svg" alt="" width="15" height="15"/> Sign out</button></div>}
      </div>
    </aside>
    {mobileOpen && <button aria-label="Close navigation" className="mobile-scrim" onClick={() => setMobileOpen(false)} />}
    <main className="workspace-main">
      <header className="topbar"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><span></span><span></span></button><div className="topbar-breadcrumb"><span>SCMS</span><span aria-hidden="true">/</span><strong>{config.opening}</strong></div><button className="topbar-account" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}><span className="user-initial">{identity.fullName.slice(0,1).toUpperCase()}</span><span>{identity.fullName}</span><span aria-hidden="true">⌄</span></button>
      {menuOpen && <div className="topbar-popover"><strong>{identity.email}</strong><button type="button" onClick={signOut}><img src="/icons/box-arrow-right.svg" alt="" width="15" height="15"/> Sign out</button></div>}</header>
      <div className="workspace-content">{children}</div>
    </main>
  </div>;
}
