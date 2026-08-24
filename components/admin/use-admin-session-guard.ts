"use client";

/* Session guard: redirects unauthenticated visitors before the administrative workspace renders. */
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

export function useAdminSessionGuard() { const router = useRouter(); const { loading } = useAuth(); useEffect(() => { if (!loading && !sessionStorage.getItem("wsa_pay_admin_token") && !localStorage.getItem("wsa_pay_admin_token")) router.replace("/login"); }, [loading, router]); return loading; }
