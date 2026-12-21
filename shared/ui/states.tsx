import { LoaderCircle, SearchX } from "lucide-react";
import { errorMessage } from "@/shared/api/api-error";
import { Button } from "./button";

export const Loading = ({ label = "Loading…" }: { label?: string }) => (
  <div
    role="status"
    className="text-muted flex items-center justify-center gap-3 py-14"
  >
    <LoaderCircle size={20} className="animate-spin" /> {label}
  </div>
);

export const Empty = ({ title, hint }: { title: string; hint?: string }) => (
  <div className="py-12 text-center">
    <SearchX size={22} className="text-primary mx-auto mb-3" aria-hidden />
    <p className="text-base font-bold">{title}</p>
    {hint && <p className="text-muted mt-2 text-[13px]">{hint}</p>}
  </div>
);

export const Failed = ({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) => (
  <div role="alert" className="py-10 text-center">
    <p className="text-danger mb-4 font-semibold">{errorMessage(error)}</p>
    <Button variant="outline" onClick={onRetry}>
      Try again
    </Button>
  </div>
);
