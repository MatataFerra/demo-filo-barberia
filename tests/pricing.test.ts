import { describe, expect, it } from "vitest";
import { formatARS, formatDuration, toggleService, totalDuration, totalPrice } from "@/lib/pricing";

describe("pricing", () => {
  it("sums price and duration", () => {
    expect(totalPrice(["corte", "cejas"])).toBe(16000);
    expect(totalDuration(["corte", "cejas"])).toBe(45);
    expect(totalPrice([])).toBe(0);
  });

  it("formats ARS without decimals", () => {
    expect(formatARS(18000).replace(/\s/g, " ")).toBe("$ 18.000");
  });

  it("formats durations", () => {
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(60)).toBe("1 h");
    expect(formatDuration(75)).toBe("1 h 15 min");
  });

  it("toggles on and off, keeping catalog order", () => {
    expect(toggleService(["cejas"], "corte")).toEqual(["corte", "cejas"]);
    expect(toggleService(["corte", "cejas"], "corte")).toEqual(["cejas"]);
  });

  it("combo replaces separate cut and beard", () => {
    expect(toggleService(["corte", "barba", "cejas"], "combo")).toEqual(["combo", "cejas"]);
  });

  it("cuts replace each other", () => {
    expect(toggleService(["corte"], "infantil")).toEqual(["infantil"]);
    expect(toggleService(["combo"], "barba")).toEqual(["barba"]);
  });
});
