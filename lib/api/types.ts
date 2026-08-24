/* API contracts: shared, transport-agnostic data shapes for every WSA PAY service. */
export type ApiRecord = Record<string, unknown>;

export type ApiEnvelope<T = unknown> = {
  data?: T;
  token?: string;
  message?: string;
  result?: string;
  status?: number;
  meta?: ApiRecord;
  links?: ApiRecord;
};

export class ApiError extends Error {
  constructor(message: string, public status = 0) {
    super(message);
    this.name = "ApiError";
  }
}
