import { render, screen } from "@testing-library/react";

import { App } from "./App";

describe("landing", () => {
  it("la portada dice qué es Atalaya y para quién, con sus dos accesos", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "Cada comercio de tu zona, a la vista" })).toBeInTheDocument();
    expect(screen.getByText(/Atalaya ayuda a las distribuidoras mayoristas/)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Cómo funciona" })[0]).toHaveAttribute("href", "#como-funciona");
    expect(screen.getAllByRole("link", { name: "Ver demo" })[0]).toHaveAttribute("href", "demo/");
  });

  it("cuenta la historia en orden y termina en el cierre", () => {
    render(<App />);
    const titles = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual([
      "El mercado no termina en la lista de clientes.",
      "¿Cuántos comercios todavía no te compran?",
      "Cada oportunidad, con un próximo paso.",
      "El territorio es el mismo. La manera de verlo, no.",
      "¿Cuántos comercios de tu zona todavía no te compran?",
    ]);
    expect(screen.getAllByRole("link", { name: "Quiero conocer mi zona" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Ver la demo" })[0]).toHaveAttribute("href", "demo/");
  });

  it("muestra las cifras del ejemplo y aclara que es ilustrativo", () => {
    render(<App />);
    expect(screen.getByText("76")).toBeInTheDocument();
    expect(screen.getByText("comercios fuera de tu cartera")).toBeInTheDocument();
    expect(screen.getByText(/Ejemplo ilustrativo\. Los resultados dependen de la cobertura/)).toBeInTheDocument();
  });

  it("no incrusta la demo ni promete aperturas o cierres", () => {
    const { container } = render(<App />);
    expect(screen.queryByRole("tab")).toBeNull();
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/\b(abrió|cerró|ya no aparece)\b/i);
    expect(text).not.toMatch(/Radar de Leads|Driven By People/);
  });

  it("en móvil cada momento trae su barrio en su etapa", () => {
    const { container } = render(<App />);
    const stages = [...container.querySelectorAll(".territory")].map((t) => t.getAttribute("data-stage"));
    expect(stages).toEqual(["known", "gap", "discovery", "action"]);
  });
});
