"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { errorMessage } from "@/shared/api/api-error";
import { appConfig } from "@/shared/config/app.config";
import { BrandLogo } from "@/shared/layout/brand-logo";
import { ThemeToggle } from "@/shared/layout/theme-toggle";
import { Button } from "@/shared/ui/button";
import { Checkbox, Field, Input } from "@/shared/ui/field";
import { Notice } from "@/shared/ui/notice";
import { loginForm, type LoginForm } from "./auth.dto";
import { useAuth } from "./auth.hooks";

export function LoginPage() {
  const router = useRouter();
  const { status, login } = useAuth();
  const [failure, setFailure] = useState("");
  const [visible, setVisible] = useState(false);
  const { register, handleSubmit, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginForm),
    defaultValues: { email: "", password: "", remember: true },
  });

  useEffect(() => {
    if (status === "signed-in") router.replace(appConfig.routes.home);
  }, [router, status]);

  const submit = handleSubmit(async values => {
    setFailure("");
    try {
      await login(values);
    } catch (error) {
      setFailure(errorMessage(error));
    }
  });

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="bg-navy flex flex-col justify-center px-6 py-10 text-white sm:px-[86px]">
        <BrandLogo className="h-[34px] w-auto self-start" />
        <div className="hidden lg:block">
          <p className="text-accent mt-20 mb-7 text-[11px] font-bold tracking-[0.16em] uppercase">
            Administrator access
          </p>
          <p className="max-w-lg text-[44px] leading-[1.15] font-bold tracking-tight">
            One clear view of your member ledger.
          </p>
          <p className="mt-6 max-w-lg text-[17px] leading-7 text-navy-muted">
            Record confirmed bank receipts, manage member currencies and follow
            every payment.
          </p>
          <p className="mt-14 flex items-center gap-4 text-[13px] text-navy-muted">
            <ShieldCheck size={22} aria-hidden /> Separate currencies. Traceable
            records. Controlled access.
          </p>
        </div>
      </section>
      <section className="relative flex items-center justify-center px-6 py-16">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <form
          onSubmit={submit}
          noValidate
          className="animate-page w-full max-w-[404px]"
        >
          <p className="text-primary-dark mb-4 text-[11px] font-bold tracking-[0.14em] uppercase">
            {appConfig.brand.name} {appConfig.brand.area}
          </p>
          <h1 className="mb-8 text-[30px] leading-tight font-bold tracking-tight">
            Sign in to your workspace
          </h1>
          <div className="space-y-5">
            {failure && <Notice tone="error">{failure}</Notice>}
            <Field
              label="Email address"
              error={formState.errors.email?.message}
            >
              <Input type="email" autoComplete="email" {...register("email")} />
            </Field>
            <Field label="Password" error={formState.errors.password?.message}>
              <Input
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                {...register("password")}
              />
            </Field>
            <div className="flex flex-wrap justify-between gap-3">
              <Checkbox label="Remember me" {...register("remember")} />
              <Checkbox
                label="Show password"
                checked={visible}
                onChange={event => setVisible(event.target.checked)}
              />
            </div>
            <Button
              type="submit"
              loading={formState.isSubmitting}
              className="w-full"
            >
              Sign in
            </Button>
          </div>
          <p className="text-muted mt-6 text-xs">
            Forgot your password? Contact your {appConfig.brand.name}{" "}
            administrator.
          </p>
        </form>
      </section>
    </main>
  );
}
