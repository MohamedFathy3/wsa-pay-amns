import { describe, expect, it } from "vitest";
import { activeFromReply } from "./currency.service";

describe("activeFromReply", () => {
  it("reads the active flag the API sends back", () => {
    const reply = {
      result: "success",
      message: { currency: "GBP", active: false },
    };
    expect(activeFromReply(reply, true)).toBe(false);
    expect(activeFromReply({ message: { active: 1 } }, false)).toBe(true);
    expect(activeFromReply({ message: { active: "0" } }, true)).toBe(false);
  });
  it("falls back to what was sent when the reply has no flag", () => {
    expect(activeFromReply(null, false)).toBe(false);
    expect(activeFromReply({ message: "ok" }, true)).toBe(true);
  });
});
