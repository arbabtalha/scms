"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Identity } from "@/lib/roles";
import { roleConfig } from "@/lib/roles";
import { sectionById, sectionsFor, overviewSection, type SectionDefinition } from "@/lib/sections";
import { createClient } from "@/lib/supabase/browser";
import { useIdentity } from "@/components/identity-provider";

const PAGE_SIZE = 12;
type Row = Record<string, unknown>;

type MetricState = { label: string; count: number | null; error?: boolean };
function formatDate(value: unknown) {
  if (!value || typeof value !== "string") return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date);
}
function formatMoney(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  return new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(Number(value));
}
function statusClass(value: unknown) {
  const safe = String(value ?? "").toLowerCase();
  if (["active", "present", "paid", "issued", "current", "posted", "returned", "true"].includes(safe)) return "status-good";
  if (["pending", "invited", "partial", "overdue", "late", "unpaid", "maintenance"].includes(safe)) return "status-attention";
  if (["suspended", "archived", "absent", "void", "lost", "false"].includes(safe)) return "status-muted";
  return "status-neutral";
}
function cellValue(row: Row, key: string, format?: string) {
  const value = key.split(".").reduce<unknown>((current, part) => current && typeof current === "object" ? (current as Row)[part] : undefined, row);
  if (format === "name") return [row.first_name, row.last_name].filter(Boolean).join(" ") || "—";
  if (format === "date") return formatDate(value);
  if (format === "money") return formatMoney(value);
  if (format === "balance") return formatMoney(Number(row.total || 0) - Number(row.amount_paid || 0));
  if (format === "number") return value === null || value === undefined ? "—" : String(value);
  if (format === "status") return value === true ? "Yes" : value === false ? "No" : String(value ?? "—").replaceAll("_", " ");
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string" && value.includes("T") && !Number.isNaN(Date.parse(value))) return formatDate(value);
  return String(value);
}

function CountStrip({ role }: { role: Identity["role"] }) {
  const identity = useIdentity();
  const metrics = roleConfig[role].metrics;
  const [values, setValues] = useState<MetricState[]>(metrics.map((metric) => ({ label: metric.label, count: null })));
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let live = true;
    const client = createClient();
    Promise.all(metrics.map(async (metric) => {
      let request = client.from(metric.table).select("id", { count: "exact", head: true });
      // This server-derived scope is for the selected workspace only; database RLS remains authoritative.
      if (identity.institutionId && identity.role !== "platform_admin") request = request.eq("institution_id", identity.institutionId);
      const { count, error } = await request;
      return { label: metric.label, count: error ? null : count ?? 0, error: Boolean(error) };
    })).then((result) => { if (live) { setValues(result); setLoading(false); } });
    return () => { live = false; };
  }, [role, identity.institutionId, identity.role]);
  return <div className="measure-strip" aria-label="Current records">
    {values.map((item) => <div className="measure" key={item.label}><span>{item.label}</span><strong className="numeric">{loading ? "–" : item.count === null ? "—" : item.count.toLocaleString()}</strong>{item.error && <small>Not available for this role</small>}</div>)}
  </div>;
}

function DataRegister({ definition }: { definition: SectionDefinition }) {
  const identity = useIdentity();
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const start = page * PAGE_SIZE;
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const client = createClient();
      let request = client.from(definition.table).select(definition.select, { count: "exact" }).order(definition.sort, { ascending: true, nullsFirst: false }).range(start, start + PAGE_SIZE - 1);
      // This server-derived scope narrows the active workspace's UI; RLS remains the access boundary.
      if (identity.institutionId && identity.role !== "platform_admin") request = request.eq("institution_id", identity.institutionId);
      if (definition.softDelete) request = request.is("deleted_at", null);
      const cleanQuery = query.trim().replace(/[\\%_]/g, (match) => `\\${match}`);
      if (cleanQuery && definition.search) request = request.ilike(definition.search, `%${cleanQuery}%`);
      const { data, count, error: requestError } = await request;
      if (requestError) throw requestError;
      setRows((data as unknown as Row[]) || []); setTotal(count ?? 0);
    } catch (cause) {
      setRows([]); setTotal(0); setError(cause instanceof Error ? cause.message : "The records could not be loaded.");
    } finally { setLoading(false); }
  }, [definition, start, query, reload, identity.institutionId, identity.role]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setPage(0); }, [query]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const headers = useMemo(() => definition.fields, [definition.fields]);
  return <section className="register-sheet" aria-labelledby="register-title">
    <div className="register-head"><div><h2 id="register-title">{definition.title}</h2><p>{definition.description}</p></div><button className="button-outline refresh-button" type="button" onClick={() => setReload((n) => n + 1)} disabled={loading}>Refresh</button></div>
    <div className="register-tools"><label htmlFor="register-search">{definition.search ? "Find a record" : "Record list"}</label>{definition.search ? <input id="register-search" type="search" placeholder="Filter these records…" value={query} onChange={(event) => setQuery(event.target.value)} /> : <span className="record-count">{total.toLocaleString()} records</span>}</div>
    {error ? <div className="state-panel state-error" role="alert"><strong>Records did not load</strong><p>{error}</p><button className="text-button" onClick={() => setReload((n) => n + 1)}>Try again</button></div> : loading ? <div className="state-panel" role="status">Loading records…</div> : rows.length === 0 ? <div className="state-panel"><strong>No records in this view.</strong><p>When records are available to your role, they will appear here.</p></div> : <div className="table-scroll"><table className="data-table"><thead><tr>{headers.map((field) => <th key={field.key} scope="col">{field.label}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={String(row.id ?? index)}>{headers.map((field) => <td key={field.key} className={`${field.format === "money" || field.format === "balance" || field.format === "number" ? "cell-numeric numeric" : ""} ${field.format === "status" ? "cell-status" : ""}`}>{field.format === "status" ? <span className={`status-text ${statusClass(row[field.key])}`}>{cellValue(row, field.key, field.format)}</span> : cellValue(row, field.key, field.format)}</td>)}</tr>)}</tbody></table></div>}
    <footer className="table-footer"><span>{total ? `${start + 1}–${Math.min(start + PAGE_SIZE, total)} of ${total.toLocaleString()}` : "0 records"}</span><div className="pagination"><button type="button" className="button-outline" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0 || loading}>Previous</button><span>Page {Math.min(page + 1, pageCount)} of {pageCount}</span><button type="button" className="button-outline" onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))} disabled={page + 1 >= pageCount || loading}>Next</button></div></footer>
  </section>;
}

function Overview({ identity }: { identity: Identity }) {
  const config = roleConfig[identity.role];
  const views = sectionsFor(identity.role);
  return <>
    <div className="page-heading"><div><p className="date-line">{new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())}</p><h1>{config.opening}</h1><p className="page-summary">A working view of records available to {identity.role === "platform_admin" ? "the platform" : identity.institutionName}.</p></div><span className="page-edition">SCMS / {identity.role === "platform_admin" ? "PLATFORM" : "SCHOOL"}</span></div>
    <CountStrip role={identity.role} />
    <div className="overview-grid"><section className="overview-register"><div className="overview-title"><div><h2>Open a register</h2><p>Choose the record you need to review.</p></div><span className="small-index">{String(views.length).padStart(2,"0")} registers</span></div><div className="register-index">{views.map((view, index) => <Link href={`/dashboard?section=${view.id}`} key={view.id} className="register-index-row"><span className="numeric index-number">{String(index + 1).padStart(2,"0")}</span><span className="index-name">{view.title}</span><span className="index-description">{view.description}</span><span aria-hidden="true" className="index-arrow">↗</span></Link>)}</div></section>
      <aside className="scope-note"><span className="scope-note-label">Your access</span><strong>{identity.roleLabel}</strong><p>Rows are delivered by Supabase under your signed-in role. Institution scope is enforced by database policies, not by a browser-supplied institution ID.</p><Link href="/dashboard?section=members">Review access</Link></aside></div>
  </>;
}

function SelectedRegister({ definition, identity }: { definition: SectionDefinition; identity: Identity }) {
  return <>
    <div className="page-heading register-page-heading"><div><p className="date-line"><Link href="/dashboard">{roleConfig[identity.role].opening}</Link><span aria-hidden="true"> / </span>{definition.title}</p><h1>{definition.title}</h1><p className="page-summary">{definition.description}</p></div><span className="page-edition">SCMS / REGISTER</span></div>
    {definition.id === "members" && <InviteControl />}
    <DataRegister key={definition.id} definition={definition} />
  </>;
}

function InviteControl() {
  const [expanded, setExpanded] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("teacher");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const result = await fetch("/api/invitations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, role }) });
    const data = await result.json().catch(() => ({}));
    setBusy(false);
    if (!result.ok) { setMessage(data.error || "Invitation could not be sent."); return; }
    setMessage("Invitation sent. The new user will appear after joining."); setEmail("");
  }
  return <section className="invite-panel"><div className="invite-lede"><div><h2>Invite a school user</h2><p>Invitation access is checked server-side. Institution scope is derived from your active membership.</p></div><button className="button-primary" type="button" onClick={() => setExpanded((value) => !value)}>{expanded ? "Close form" : "Invite user"}</button></div>
    {expanded && <form className="invite-form" onSubmit={invite}><label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Role<select value={role} onChange={(event) => setRole(event.target.value)}>{[["teacher","Teacher"],["student","Student"],["parent","Parent / guardian"],["accountant","Accountant"],["librarian","Librarian"],["transport_manager","Transport manager"],["staff","Administrative staff"]].map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label><button className="button-outline" type="submit" disabled={busy}>{busy ? "Sending…" : "Send invitation"}</button>{message && <p className="invite-message" role="status">{message}</p>}</form>}
  </section>;
}

export default function DashboardView({ section }: { section: string }) {
  const identity = useIdentity();
  const definition = section === "overview" ? null : sectionById(identity.role, section);
  if (section !== "overview" && !definition) return <Overview identity={identity} />;
  return definition ? <SelectedRegister definition={definition} identity={identity} /> : <Overview identity={identity} />;
}
