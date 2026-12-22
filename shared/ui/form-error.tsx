"use client";

import { useEffect, useMemo, useState } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { ApiError, errorMessage, fieldLabel } from "@/shared/api/api-error";
import { Notice } from "./notice";

/**
 * Shows a failed save in a form. Validation errors from the API are put under
 * the field they belong to, and the cursor moves to the first one; anything
 * that has no field in this form is listed in the box, with its field name.
 */
export function FormError<T extends FieldValues>({
  error,
  form,
  onFieldErrors,
}: {
  error: Error | null | undefined;
  form: Pick<UseFormReturn<T>, "setError" | "setFocus" | "getValues">;
  /** Called first, e.g. to leave a review step so the fields are visible. */
  onFieldErrors?: () => void;
}) {
  const { onForm, offForm } = useMemo(() => {
    const onForm: [string, string][] = [];
    const offForm: [string, string][] = [];
    if (error instanceof ApiError) {
      const values = form.getValues() as Record<string, unknown>;
      for (const entry of Object.entries(error.fields))
        (entry[0] in values ? onForm : offForm).push(entry);
    }
    return { onForm, offForm };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  // The label the person sees on screen, e.g. "Administrator email".
  const [labels, setLabels] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!onForm.length) return;
    onFieldErrors?.();
    for (const [key, message] of onForm)
      form.setError(key as Path<T>, { type: "server", message });
    // After the fields are shown again (e.g. back from a review step).
    const found: Record<string, string> = {};
    for (const [key] of onForm) {
      const input = document.querySelector<HTMLInputElement>(`[name="${key}"]`);
      const text = input?.labels?.[0]?.textContent?.trim();
      if (text) found[key] = text.replace(/\s*\(.*\)$/, "");
    }
    setLabels(found);
    const first = onForm[0]![0] as Path<T>;
    const timer = setTimeout(() =>
      form.setFocus(first, { shouldSelect: true })
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onForm]);

  if (!error) return null;
  if (!(error instanceof ApiError) || !error.hasFieldErrors)
    return <Notice tone="error">{errorMessage(error)}</Notice>;

  return (
    <Notice tone="error">
      <span className="block font-semibold">
        {onForm.length
          ? `Fix the highlighted ${onForm.length === 1 ? "field" : "fields"}: ${onForm
              .map(([key]) => labels[key] ?? fieldLabel(key))
              .join(", ")}.`
          : "The server rejected this request."}
      </span>
      {offForm.length > 0 && (
        <ul className="mt-1 list-disc pl-5">
          {offForm.map(([key, message]) => (
            <li key={key}>
              <span className="font-semibold">{fieldLabel(key)}:</span>{" "}
              {message}
            </li>
          ))}
        </ul>
      )}
    </Notice>
  );
}
