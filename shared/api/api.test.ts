import { describe, expect, it } from "vitest";
import {
  encodeEntryNote,
  decodeEntryNote,
} from "@/features/transactions/entry-note";
import {
  emptyFilters,
  matchesFilters,
  toApiFilters,
} from "@/features/transactions/transaction.filters";
import { transactionModel } from "@/features/transactions/transaction.model";
import { overviewMetrics } from "@/features/overview/overview.metrics";
import { createMemberDto } from "@/features/members/member.dto";
import { walletTransactionDto } from "@/features/wallets/wallet.dto";
import { toCsv } from "@/shared/lib/download";
import { positiveAmount, sumMoney } from "@/shared/lib/money";
import { BaseService } from "./base-service";
import { toDto, toFormData } from "./dto";
import type { HttpTransport } from "./http-client";
import { listQueryDto, parsePage } from "./list";

const tx = (row: object) => transactionModel.parse(row);

describe("money", () => {
  it("adds in cents", () => expect(sumMoney([0.1, 0.2])).toBe(0.3));
  it.each(["0", "-5", "1,000", "1.005", "abc", ""])("rejects %s", value =>
    expect(positiveAmount.safeParse(value).success).toBe(false)
  );
});

describe("DTOs", () => {
  it("keeps the documented list body and drops empty filters", () =>
    expect(
      toDto(listQueryDto, { filters: { search: "", type: "deposit" } })
    ).toEqual({
      filters: { type: "deposit" },
      orderBy: "id",
      orderByDirection: "desc",
      perPage: 12,
      paginate: 1,
      deleted: false,
    }));
  it.each([0.07, 1.1, 19.99, 4999.95, 123456.78])("accepts %s", balance =>
    expect(
      walletTransactionDto.safeParse({
        type: "add",
        currency: "USD",
        balance,
        description: "x",
      }).success
    ).toBe(true)
  );
  it("strips fields the endpoint does not know", () =>
    expect(
      toDto(walletTransactionDto, {
        type: "withdraw",
        currency: "EUR",
        balance: 5,
        description: "x",
        admin: true,
      } as never)
    ).not.toHaveProperty("admin"));
  it("omits empty multipart fields", () => {
    const form = toFormData({ a: "1", b: "", c: undefined, d: true } as never);
    expect([...form.entries()]).toEqual([
      ["a", "1"],
      ["d", "1"],
    ]);
  });
  it("requires valid member emails", () =>
    expect(createMemberDto.safeParse({ name: "A", email: "bad" }).success).toBe(
      false
    ));
});

describe("lists", () => {
  it("reads resources and raw paginators", () => {
    const rows = [{ id: 1 }];
    expect(
      parsePage(
        { data: rows, meta: { last_page: 3, total: 30 } },
        transactionModel
      )
    ).toMatchObject({ lastPage: 3, total: 30 });
    expect(
      parsePage(
        { data: { data: rows, last_page: 2, total: 9 } },
        transactionModel
      )
    ).toMatchObject({ lastPage: 2, total: 9 });
  });
  it("does not show a malformed answer as an empty list", () =>
    expect(() => parsePage({ data: "oops" }, transactionModel)).toThrow());
  it("reads every page", async () => {
    const http: HttpTransport = {
      request: async (_method, path) => ({
        data: [
          {
            id: Number(
              new URLSearchParams(path.split("?")[1]).get("page") ?? 1
            ),
          },
        ],
        meta: { last_page: 6, total: 6 },
      }),
      download: async () => new Blob(),
    };
    class Probe extends BaseService {
      all = () => this.listAll("/x", transactionModel);
    }
    const result = await new Probe(http).all();
    expect(result.rows.map(row => row.id)).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
    ]);
    expect(result.complete).toBe(true);
  });
});

describe("transactions", () => {
  it("asks for received transfers by receiver", () => {
    expect(
      toApiFilters(emptyFilters, { memberId: "7", received: true })
    ).toMatchObject({ to_user_id: "7", type: "transfer" });
    expect(toApiFilters(emptyFilters, { memberId: "7" })).toMatchObject({
      user_id: "7",
    });
  });
  it("keeps the longest entry inside VARCHAR(255)", () =>
    expect(
      encodeEntryNote({
        reference: "r".repeat(80),
        confirmedDate: "2026-12-17",
        note: "n".repeat(140),
      }).length
    ).toBeLessThanOrEqual(255));
  it("round-trips the reference and date", () => {
    const note = {
      reference: "B-1",
      confirmedDate: "2026-12-17",
      note: "a | b",
    };
    expect(decodeEntryNote(encodeEntryNote(note))).toEqual(note);
    expect(decodeEntryNote("plain").note).toBe("plain");
  });
  it("never guesses a currency", () => expect(tx({ id: 1 }).currency).toBe(""));
  it("hides rows outside the filter", () => {
    const row = tx({ type: "add", currency: "USD", created_at: "2026-12-10" });
    expect(
      matchesFilters(row, {
        ...emptyFilters,
        movement: "add",
        to: "2026-12-10",
      })
    ).toBe(true);
    expect(matchesFilters(row, { ...emptyFilters, currency: "EUR" })).toBe(
      false
    );
  });
  it("totals one currency and skips pending and failed entries", () => {
    const base = { type: "deposit", currency: "USD", amount: "1,000.00" };
    const metrics = overviewMetrics(
      [],
      [
        tx({ ...base, status: "approved" }),
        tx({ ...base, status: "pending" }),
        tx({ ...base, status: "suspended" }),
        tx({ ...base, status: "approved", currency: "EUR" }),
      ],
      "USD"
    );
    expect(metrics.credits).toBe(1000);
    expect(metrics.pending).toBe(1);
  });
});

it("neutralises spreadsheet formulas", () =>
  expect(toCsv([["=1+1", -5]])).toBe('"\'=1+1","-5"'));
