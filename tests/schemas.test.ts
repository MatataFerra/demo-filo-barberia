import { describe, expect, it } from "vitest";
import { customerSchema } from "@/lib/schemas";

describe("customer schema", () => {
  it("normalizes Argentine phone formats", () => {
    for (const phone of ["+54 9 2252 123456", "2252123456", "11 1234-5678", "(2252) 12-3456"]) {
      const r = customerSchema.safeParse({ name: "Ana", phone });
      expect(r.success, phone).toBe(true);
      if (r.success) expect(r.data.phone).toMatch(/^\d{10,13}$/);
    }
  });

  it("rejects short phones and garbage", () => {
    expect(customerSchema.safeParse({ name: "Ana", phone: "123456" }).success).toBe(false);
    expect(customerSchema.safeParse({ name: "Ana", phone: "llamame" }).success).toBe(false);
  });

  it("validates name length with Spanish messages", () => {
    const r = customerSchema.safeParse({ name: " A ", phone: "2252123456" });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toMatch(/nombre/i);
  });

  it("treats empty email and note as absent", () => {
    const r = customerSchema.parse({ name: "Ana", phone: "2252123456", email: "", note: "  " });
    expect(r.email).toBeUndefined();
    expect(r.note).toBeUndefined();
  });

  it("rejects invalid email", () => {
    expect(
      customerSchema.safeParse({ name: "Ana", phone: "2252123456", email: "ana@" }).success,
    ).toBe(false);
  });
});
