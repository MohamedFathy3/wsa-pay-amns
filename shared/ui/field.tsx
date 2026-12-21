import {
  cloneElement,
  useId,
  type ComponentProps,
  type ReactElement,
} from "react";

type ControlProps = {
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/** Connects a label and an error message to one input. */
export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactElement<ControlProps>;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-[13px] font-semibold text-label"
      >
        {label}
      </label>
      {cloneElement(children, {
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? `${id}-error` : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="text-danger mt-1.5 text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

export const Input = (props: ComponentProps<"input">) => (
  <input {...props} className="input" />
);
export const Select = (props: ComponentProps<"select">) => (
  <select {...props} className="input" />
);
export const Textarea = (props: ComponentProps<"textarea">) => (
  <textarea rows={2} {...props} className="input" />
);

export function Checkbox({
  label,
  error,
  ...props
}: ComponentProps<"input"> & { label: string; error?: string }) {
  return (
    <div>
      <label className="inline-flex items-center gap-3 text-[14px]">
        <input
          {...props}
          type="checkbox"
          aria-invalid={Boolean(error)}
          className="accent-primary size-[17px]"
        />
        {label}
      </label>
      {error && (
        <p role="alert" className="text-danger mt-1.5 text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
