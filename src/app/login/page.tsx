import LoginForm from "@/components/login-form";
import { Suspense } from "react";

export default function LoginPage() {
  return <main className="login-page">
    <section className="login-card" aria-labelledby="login-title">
      <a className="brand-lockup login-brand" href="/" aria-label="SCMS home">
        <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36"><path d="M5 14.5 18 6l13 8.5v15H5z"/><path d="M12 29V17h12v12M15 21h2m3 0h2M18 6v6"/></svg></span>
        <span><strong>SCMS</strong><small>School management</small></span>
      </a>
      <h1 id="login-title">Sign in to your school.</h1>
      <p className="login-intro">Use the account you received by invitation. New accounts are created by your school administrator.</p>
      <Suspense fallback={<p className="form-hint">Loading secure sign-in…</p>}><LoginForm /></Suspense>
      <p className="login-footnote">Access is limited to invited school and platform accounts.</p>
    </section>
    <aside className="login-side" aria-label="School record summary">
      <div className="side-engraving" aria-hidden="true"><svg viewBox="0 0 360 360"><path d="M180 35 318 108v144l-138 73L42 252V108z"/><path d="M180 35v146m0 0 138-73m-138 73L42 108m138 73v144M95 137h170v96H95z"/><path d="M125 167h110m-110 30h110m-110 30h68"/></svg></div>
      <div className="side-copy"><p>One school.<br/>A clearer record.</p><span>Attendance, learning and finance</span></div>
      <span className="side-edition">SCMS / 01</span>
    </aside>
  </main>;
}
