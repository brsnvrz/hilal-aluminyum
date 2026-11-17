import { describe, it, expect } from "vitest";
import { weightKg, MATERIALS } from "./metal";

describe("metal weight", () => {
  it("materials only contain aluminium and zinc", () => {
    expect(MATERIALS).toHaveLength(2);
    expect(MATERIALS.map((m) => m.id)).toEqual(["aluminyum", "cinko"]);
  });

  it("1000x1000x1 mm aluminium plate weighs 2.7 kg", () => {
    expect(weightKg("levha", { a: 1000, t: 1 }, 1000, 2.7)).toBeCloseTo(2.7, 5);
  });

  it("Ø10 mm zinc bar, 1 m weighs ~0.5607 kg", () => {
    expect(weightKg("yuvarlak", { d: 10 }, 1000, 7.14)).toBeCloseTo(0.5607, 3);
  });

  it("invalid tube wall gives zero", () => {
    expect(weightKg("boru", { d: 10, t: 6 }, 1000, 2.7)).toBe(0);
  });
});
