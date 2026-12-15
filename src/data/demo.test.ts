import { ALL, BAJAS, BOARD_INICIAL, DIC, NOT_IN_MAP, NO_CLIENTES, TOP, clase, motivos } from "./demo";

describe("datos de la demo: los mismos números que la landing", () => {
  it("121 comercios en diciembre, 45 te compran (6 sin compras hace 60 días) y 76 no", () => {
    expect(ALL).toHaveLength(123);
    expect(DIC).toHaveLength(121);
    expect(DIC.filter((d) => d.st !== "no")).toHaveLength(45);
    expect(DIC.filter((d) => d.st === "in")).toHaveLength(6);
    expect(NO_CLIENTES).toHaveLength(76);
  });

  it("3 nuevos en Google Maps (2 no clientes) y 2 que ya no figuran (1 cliente)", () => {
    const altas = DIC.filter((d) => d.alta);
    expect(altas).toHaveLength(3);
    expect(altas.filter((d) => d.st === "no")).toHaveLength(2);
    expect(BAJAS).toHaveLength(2);
    expect(BAJAS.filter((b) => b.st === "cli")).toHaveLength(1);
  });

  it("cobertura: 5 clientes que no aparecen, uno de ellos es la baja que era cliente", () => {
    expect(NOT_IN_MAP).toHaveLength(5);
    expect(NOT_IN_MAP[0]).toBe(BAJAS[0].name);
  });

  it("el tablero arranca con 14 prospectos, los de mayor prioridad, y 2 vencidos", () => {
    expect(BOARD_INICIAL).toHaveLength(14);
    expect(BOARD_INICIAL.map((b) => b.id)).toEqual(TOP.slice(0, 14).map((d) => d.id));
    expect(BOARD_INICIAL.filter((b) => b.late)).toHaveLength(2);
  });

  it("la prioridad combina potencial y facilidad, y los motivos son de vendedor", () => {
    for (const d of ALL) expect(d.prio).toBe(Math.round(d.pot * .6 + d.acc * .4));
    const primero = TOP[0];
    expect(["Visitar primero", "Vale la visita", "Fácil de contactar, compra chica", "Más adelante"]).toContain(clase(primero));
    expect(motivos(primero).join(" ")).not.toMatch(/web/i);
  });
});
