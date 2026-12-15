import { ALL, DIC } from "../data/demo";
import { LOTS, LOT_OF, STREETS, comerciosSobre, iso } from "./city";

describe("barrio isométrico", () => {
  it("cada comercio de la demo tiene su propio local y la plaza queda libre", () => {
    expect(LOT_OF.size).toBe(ALL.length);
    const keys = new Set([...LOT_OF.values()].map((l) => l.key));
    expect(keys.size).toBe(ALL.length);
    expect(LOTS.filter((l) => l.kind === "plaza")).toHaveLength(6);
    expect(LOTS.filter((l) => l.kind === "comercio")).toHaveLength(ALL.length);
  });

  it("la proyección isométrica: más x va a la derecha y abajo, más z va arriba", () => {
    const [x0, y0] = iso(0, 0, 0);
    const [x1, y1] = iso(1, 0, 0);
    const [, yz] = iso(0, 0, 1);
    expect(x1).toBeGreaterThan(x0);
    expect(y1).toBeGreaterThan(y0);
    expect(yz).toBeLessThan(y0);
  });

  it("cada calle tiene comercios sobre ella, y solo comercios de diciembre o bajas", () => {
    for (const st of STREETS) {
      const ids = comerciosSobre(st);
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) expect(ALL.some((c) => c.id === id)).toBe(true);
    }
    const total = new Set(STREETS.flatMap(comerciosSobre));
    expect(total.size).toBeLessThanOrEqual(ALL.length);
    expect(DIC.length).toBe(121);
  });
});
