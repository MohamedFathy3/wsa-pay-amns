import clsx from "clsx";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-hover border-primary",
  outline: "border-primary text-primary-dark bg-surface hover:bg-primary-soft",
  ghost: "border-transparent text-primary-dark hover:bg-primary-soft",
  danger: "border-[#b42318] bg-[#b42318] text-white hover:bg-[#93190f]",
  "danger-ghost": "border-transparent text-danger hover:bg-danger-soft",
};

type Props = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  small?: boolean;
  loading?: boolean;
  icon?: ReactNode;
};

export function Button({
  variant = "primary",
  small,
  loading,
  icon,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-md border font-bold whitespace-nowrap transition-[color,background-color,border-color,scale] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50",
        small ? "min-h-8 px-2.5 text-xs" : "min-h-[43px] px-[18px] text-[13px]",
        variants[variant],
        className
      )}
      {...props}
    >
      {loading ? <LoaderCircle size={16} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}
