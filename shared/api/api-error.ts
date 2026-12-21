import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status; 0 means no response arrived. */
    readonly status = 0
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ZodError)
    return error.issues
      .map(issue => `${issue.path.join(".") || "Data"}: ${issue.message}`)
      .join(" · ");
  if (error instanceof Error) return error.message;
  return "Something went wrong. Try again.";
}
