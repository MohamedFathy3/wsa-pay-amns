"use client";

/* Login controller: owns session submission and navigation while keeping the route and form presentational. */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";

export function useLoginController() {
  const router = useRouter(); const { login } = useAuth(); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [remember, setRemember] = useState(true); const [showPassword, setShowPassword] = useState(false); const [submitting, setSubmitting] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); setSubmitting(true); try { await login(email.trim(), password, remember); router.replace("/admin/dashboard"); } catch (reason) { toast.error("Unable to sign in", { description: reason instanceof Error ? reason.message : "Please check the administrator credentials and try again." }); } finally { setSubmitting(false); } }
  return { email, password, remember, showPassword, submitting, setEmail, setPassword, setRemember, togglePassword: () => setShowPassword((current) => !current), submit };
}
