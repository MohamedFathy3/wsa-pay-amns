import { ZodError } from "zod";

/** Readable names for API field keys, used when a message names a field. */
const FIELD_LABELS: Record<string, string> = {
  name: "Name",
  display_name: "Display name",
  email: "Login email",
  email_company: "Company email",
  phone: "Phone",
  fax: "Fax",
  password: "Password",
  current_password: "Current password",
  address_one: "Address",
  address_two: "Address line 2",
  city: "City",
  state: "State",
  postal_code: "Postal code",
  country_id: "Country",
  network_id: "Network",
  status: "Status",
  logo: "Logo",
  amount: "Amount",
  currency: "Currency",
  user_id: "Member",
  to_user_id: "Recipient",
  first_name_administrator: "Administrator first name",
  middle_name_administrator: "Administrator middle name",
  last_name_administrator: "Administrator last name",
  mobile_administrator: "Administrator mobile",
  phone_administrator: "Administrator phone",
  account_name: "Account name",
  account_number: "Account number",
  bank_name: "Bank name",
  swift: "SWIFT",
  iban: "IBAN",
};

export function fieldLabel(key: string): string {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  const words = key.replace(/[._]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export class ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status; 0 means no response arrived. */
    readonly status = 0,
    /** Laravel validation errors: field key → first message. */
    readonly fields: Readonly<Record<string, string>> = {}
  ) {
    super(message);
    this.name = "ApiError";
  }

  get hasFieldErrors() {
    return Object.keys(this.fields).length > 0;
  }
}

/** Laravel `errors` → { field: first message } */
export function fieldErrorsFrom(errors: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!errors || typeof errors !== "object") return out;
  for (const [key, value] of Object.entries(
    errors as Record<string, unknown>
  )) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first) out[key] = first;
  }
  return out;
}

/** One line per problem, each prefixed with where it is. */
export function errorMessage(error: unknown): string {
  if (error instanceof ZodError)
    return error.issues
      .map(
        issue =>
          `${fieldLabel(issue.path.join(".")) || "Data"}: ${issue.message}`
      )
      .join(" · ");
  if (error instanceof ApiError && error.hasFieldErrors)
    return Object.entries(error.fields)
      .map(([key, message]) => `${fieldLabel(key)}: ${message}`)
      .join(" · ");
  if (error instanceof Error) return error.message;
  return "Something went wrong. Try again.";
}
