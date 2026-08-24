"use client";

/* Login route: composes branded identity, controlled form, and controller without embedding UI implementation. */
import { LoginBrandPanel } from "@/components/auth/login-brand-panel";
import { LoginForm } from "@/components/auth/login-form";
import { useLoginController } from "@/components/auth/use-login-controller";

export default function LoginPage() {
  const login = useLoginController();
  return <main className="login-shell"><LoginBrandPanel /><LoginForm email={login.email} password={login.password} remember={login.remember} showPassword={login.showPassword} submitting={login.submitting} onEmailChange={login.setEmail} onPasswordChange={login.setPassword} onRememberChange={login.setRemember} onTogglePassword={login.togglePassword} onSubmit={login.submit} /></main>;
}
