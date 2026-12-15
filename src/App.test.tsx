import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { App } from "./App";
import { NO_CLIENTES } from "./data/demo";

describe("landing", () => {
  it("muestra el título aprobado, los dos llamados a la acción y la cifra de oportunidad", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "Cada comercio de tu zona, a la vista" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Quiero el mapa de mi zona/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Probar la demo" }).length).toBeGreaterThan(0);
    expect(screen.getByText("comercios de la zona todavía no te compran")).toBeInTheDocument();
    expect(screen.getByText("Ejemplo con datos inventados")).toBeInTheDocument();
  });

  it("mantiene los anclajes de la landing original", () => {
    const { container } = render(<App />);
    for (const id of ["inicio", "problema", "fuertes", "demo", "lunes", "para-quien", "empezar"]) {
      expect(container.querySelector(`#${id}`)).not.toBeNull();
    }
  });

  it("nunca afirma que un comercio abrió o cerró: habla de Google Maps", () => {
    const { container } = render(<App />);
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/Ya no aparece\b/);
    expect(text).toMatch(/nuevos en Google Maps desde el último relevamiento/);
  });

  it("entrar a una calle lista sus ferreterías", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Av. del Comercio" }));
    expect(await screen.findByText(/ferreterías, \d+ todavía no te compran/)).toBeInTheDocument();
  });
});

describe("demo", () => {
  it("A quién visitar lista los 76 no clientes y filtra por celular", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("tab", { name: "A quién visitar" }));
    const list = await screen.findByRole("list", { name: "Comercios por prioridad de visita" }, { timeout: 5000 });
    expect(within(list).getAllByRole("listitem")).toHaveLength(NO_CLIENTES.length);
    await user.click(screen.getByRole("checkbox", { name: "Solo con celular" }));
    const conCel = NO_CLIENTES.filter((d) => d.cel).length;
    // las filas que salen se desvanecen antes de irse
    await waitFor(() => expect(within(list).getAllByRole("listitem")).toHaveLength(conCel), { timeout: 3000 });
  });

  it("en Seguimiento, mover una tarjeta vencida quita el aviso", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("tab", { name: "Seguimiento" }));
    expect(await screen.findByText(/2 seguimientos vencidos/)).toBeInTheDocument();
    const mover = screen.getAllByRole("button", { name: /^Mover .* a Interesado$/ });
    await user.click(mover[0]);
    expect(await screen.findByText(/1 seguimiento vencido/)).toBeInTheDocument();
  });

  it("las pestañas se recorren con las flechas del teclado", async () => {
    const user = userEvent.setup();
    render(<App />);
    screen.getByRole("tab", { name: "Territorio" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "A quién visitar" })).toHaveAttribute("aria-selected", "true");
  });
});
