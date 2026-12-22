import { appConfig } from "@/shared/config/app.config";
import { ApiError, fieldErrorsFrom } from "./api-error";
import type { Dto } from "./dto";
import { sessionStore } from "./session-store";

export const UNAUTHORIZED_EVENT = "app:unauthorized";

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

/** What services depend on, so the transport can be swapped or faked in tests. */
export interface HttpTransport {
  request(method: Method, path: string, body?: Dto): Promise<unknown>;
  /** POST with a body, or GET when no body is given. */
  download(path: string, body?: Dto): Promise<Blob>;
}

function messageFrom(payload: unknown, status: number): string {
  if (payload && typeof payload === "object") {
    const { message, error, errors } = payload as {
      message?: unknown;
      error?: unknown;
      errors?: Record<string, string | string[]>;
    };
    // A field-by-field list is shown by errorMessage(); this is the summary.
    if (Object.keys(fieldErrorsFrom(errors)).length)
      return "Some fields need attention.";
    // Wallet endpoints answer with `error`, the others with `message`.
    for (const text of [message, error])
      if (typeof text === "string" && text) return text;
  }
  if (status === 401) return "Your session has expired. Sign in again.";
  if (status === 403) return "Your account is not allowed to do this.";
  return `The server could not complete this request (${status}).`;
}

function parseBody(raw: string): unknown {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return raw;
  }
}

/** The only class that talks to the network. */
export class HttpClient implements HttpTransport {
  constructor(private readonly baseUrl: string) {}

  async request(method: Method, path: string, body?: Dto): Promise<unknown> {
    const response = await this.send(method, path, "application/json", body);
    const payload = parseBody(await response.text());
    // Laravel can answer HTTP 200 with an error status inside the envelope.
    const inner = (payload as { status?: unknown } | null)?.status;
    const status =
      response.ok && typeof inner === "number" && inner >= 400
        ? inner
        : response.status;
    if (response.status === 401)
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    this.assertOk(status, payload);
    return payload;
  }

  async download(path: string, body?: Dto): Promise<Blob> {
    const accept = "application/pdf, application/octet-stream";
    const method = body === undefined ? "GET" : "POST";
    const response = await this.send(method, path, accept, body);
    if (!response.ok)
      this.assertOk(response.status, parseBody(await response.text()));
    return response.blob();
  }

  private async send(
    method: Method,
    path: string,
    accept: string,
    body?: Dto
  ): Promise<Response> {
    const headers = new Headers({ Accept: accept });
    const token = sessionStore.token;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const isForm = body instanceof FormData;
    if (body !== undefined && !isForm)
      headers.set("Content-Type", "application/json");
    try {
      return await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        cache: "no-store",
        body:
          body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(
        method === "GET" || path.includes("/index")
          ? "The server could not be reached. Check the connection and try again."
          : "No answer came back from the server, so this may or may not have been saved. Refresh and check before trying again."
      );
    }
  }

  private assertOk(status: number, payload: unknown) {
    if (status < 400) return;
    const errors = (payload as { errors?: unknown } | null)?.errors;
    throw new ApiError(
      messageFrom(payload, status),
      status,
      fieldErrorsFrom(errors)
    );
  }
}

export const httpClient = new HttpClient(appConfig.api.baseUrl);
