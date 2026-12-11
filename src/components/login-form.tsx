"use client";
import { FormEvent, useRef, useState } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export default function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const captchaRef = useRef<HCaptcha>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const siteKey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!configured) { setMessage("Supabase is not configured yet. Add the public project URL and key to .env.local."); return; }
    if (!siteKey) { setMessage("hCaptcha site key is missing. Add NEXT_PUBLIC_HCAPTCHA_SITE_KEY to .env.local to enable sign-in."); return; }
    if (!captchaToken) { setMessage("Complete the hCaptcha check before signing in."); return; }
    setBusy(true);
    const { error } = await createClient().auth.signInWithPassword({ email, password, options: { captchaToken } });
    setBusy(false);
    if (error) {
      setMessage("Sign-in was not accepted. Check your invitation details, then try a fresh verification.");
      setCaptchaToken("");
      captchaRef.current?.resetCaptcha();
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  }

  const accessError = search.get("access") === "needed";
  return <form className="login-form" onSubmit={submit}>
    {accessError && <p className="form-alert" role="alert">Your account has no active school role yet. Ask your school administrator to check the invitation.</p>}
    <label htmlFor="email">Email address</label>
    <input id="email" name="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
    <label htmlFor="password">Password</label>
    <input id="password" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
    {siteKey ? <div className="captcha-frame"><HCaptcha ref={captchaRef} sitekey={siteKey} onVerify={setCaptchaToken} onExpire={() => setCaptchaToken("")} onError={() => { setCaptchaToken(""); setMessage("hCaptcha could not load. Check the site key and allowed hostnames."); }} /></div> : <div className="captcha-placeholder"><span>Verification required</span><small>hCaptcha site key is not configured.</small></div>}
    {message && <p className="form-alert" role="alert">{message}</p>}
    <button className="button-primary login-submit" disabled={busy || !configured || !siteKey} type="submit">{busy ? "Checking access…" : "Sign in"}<span aria-hidden="true">↗</span></button>
    {!configured && <p className="form-hint">Configure Supabase in <code>.env.local</code> to activate sign-in.</p>}
  </form>;
}
