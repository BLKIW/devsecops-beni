import { describe, expect, it } from "vitest";
import { appendPoint } from "./api.js";

describe("historique du graphique", () => {
  it("garde les 90 dernières mesures", () => {
    expect(appendPoint(Array(90).fill(20), { temperature: 23 })).toEqual([
      ...Array(89).fill(20),
      23,
    ]);
  });

  it("ignore une mesure indisponible", () => {
    expect(appendPoint([23], {})).toEqual([23]);
  });
});
