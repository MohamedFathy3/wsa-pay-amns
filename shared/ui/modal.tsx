"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

/** Native dialog: focus trap, Escape and screen-reader support come built in. */
export function Modal({
  title,
  busy,
  onClose,
  children,
}: {
  title: string;
  /** Blocks closing while a request is running. */
  busy?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="text-ink border-line m-auto border max-h-[90dvh] w-[min(680px,calc(100vw-24px))] overflow-y-auto rounded-xl bg-surface p-5 shadow-2xl sm:p-[26px]"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-[19px] font-bold tracking-tight">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          disabled={busy}
          onClick={onClose}
          className="rounded-md p-2 hover:bg-canvas disabled:opacity-40"
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
