import clsx from "clsx";

const tones = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-neutral-soft text-muted",
};
export type Tone = keyof typeof tones;

export const Badge = ({ tone, children }: { tone: Tone; children: string }) => (
  <span
    className={clsx(
      "inline-block rounded px-2.5 py-1 text-[11px] font-bold capitalize",
      tones[tone]
    )}
  >
    {children}
  </span>
);
