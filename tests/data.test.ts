import { describe, expect, it } from "vitest";
import { BARBERS } from "@/data/barbers";
import { EXCLUSIONS, SERVICES } from "@/data/services";
import { barberSchema, serviceSchema } from "@/lib/schemas";

describe("catalog data", () => {
  it("every service matches the schema", () => {
    for (const s of SERVICES) expect(serviceSchema.parse(s)).toEqual(s);
  });

  it("every barber matches the schema", () => {
    for (const b of BARBERS) expect(barberSchema.parse(b)).toEqual(b);
  });

  it("exclusions are symmetric", () => {
    for (const [id, excluded] of Object.entries(EXCLUSIONS)) {
      for (const other of excluded) {
        expect(EXCLUSIONS[other], `${other} should exclude ${id}`).toContain(id);
      }
    }
  });
});
