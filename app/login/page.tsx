"use client";

/* Ledger Atelier: a composed split-screen login uses dark ink, calm whitespace, and a single violet decision path. */
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login(email.trim(), password, remember);
      router.replace("/admin/dashboard");
    } catch (reason) {
      toast.error("Unable to sign in", { description: reason instanceof Error ? reason.message : "Please check the administrator credentials and try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-brand" aria-label="WSA PAY platform introduction">
        <div className="brand-orbit brand-orbit-one" />
        <div className="brand-orbit brand-orbit-two" />
        <div className="login-brand-content">
          <div className="wordmark wordmark-on-dark">
            <span className="brand-knot" aria-hidden="true"><i /><i /><i /></span>
            <span>WSA <b>PAY</b></span>
          </div>
          <div className="login-eyebrow">WORLD SHIPPING ALLIANCE</div>
          <h1>Financial operations, held to account.</h1>
          <p>Manage member accounts, payment movement and global financial operations from one secure control surface.</p>
          <div className="brand-route" aria-hidden="true">
            <i /><i /><i /><i />
          </div>
          <div className="brand-stats">
            <div><strong>3</strong><span>Core currencies</span></div>
            <div><strong>Global</strong><span>Member network</span></div>
            <div><strong>24/7</strong><span>Operational visibility</span></div>
          </div>
        </div>
        <small>WSA PAY · Admin Financial Operations</small>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={submit} noValidate>
          <div className="login-heading">
            <span className="stamp"><LockKeyhole size={17} /></span>
            <div>
              <p className="section-kicker">ADMIN ACCESS</p>
              <h2>Open today’s control ledger</h2>
            </div>
          </div>
          <p className="login-subtitle">Verify administrator credentials before reviewing live member balances and payment movement.</p>
          <p className="ledger-register">SECURE REGISTER · ADMINISTRATOR ACCESS 01</p>

          <label className="field-label" htmlFor="email">Email address</label>
          <div className="input-wrap">
            <Mail size={18} aria-hidden="true" />
            <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@company.com" autoComplete="email" required />
          </div>

          <div className="field-row">
            <label className="field-label" htmlFor="password">Password</label>
            <button type="button" className="text-button" onClick={() => toast.info("Password reset access", { description: "Contact the WSA PAY platform owner to reset administrator access." })}>Forgot password?</button>
          </div>
          <div className="input-wrap">
            <LockKeyhole size={18} aria-hidden="true" />
            <input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" required />
            <button type="button" className="icon-button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((current) => !current)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>

          <label className="remember-row"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /><span>Remember this trusted device</span></label>
          <button type="submit" className="primary-action login-action" disabled={submitting}>{submitting ? "Signing in…" : <>Sign in <ArrowRight size={18} /></>}</button>

          <div className="security-note"><ShieldCheck size={18} /><span>Your account is protected with enterprise-grade security.</span></div>
        </form>
      </section>
    </main>
  );
}
