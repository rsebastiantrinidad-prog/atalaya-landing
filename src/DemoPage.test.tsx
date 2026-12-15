import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { NO_CLIENTES } from "./data/demo";
import { DemoPage } from "./DemoPage";

describe("página de la demo", () => {
  it("tiene su título, la vuelta a la portada y la cifra secundaria", () => {
    render(<DemoPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Demo de Atalaya" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Volver a la portada/ })).toHaveAttribute("href", "../");
    expect(screen.getByText("nuevos en Google Maps desde el último relevamiento")).toBeInTheDocument();
  });

  it("entrar a una calle lista sus ferreterías", async () => {
    const user = userEvent.setup();
    render(<DemoPage />);
    await user.click(screen.getByRole("button", { name: "Av. del Comercio" }));
    expect(await screen.findByText(/ferreterías, \d+ todavía no te compran/)).toBeInTheDocument();
  });

  it("A quién visitar lista los 76 no clientes y filtra por celular", async () => {
    const user = userEvent.setup();
    render(<DemoPage />);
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
    render(<DemoPage />);
    await user.click(screen.getByRole("tab", { name: "Seguimiento" }));
    expect(await screen.findByText(/2 seguimientos vencidos/)).toBeInTheDocument();
    const mover = screen.getAllByRole("button", { name: /^Mover .* a Interesado$/ });
    await user.click(mover[0]);
    expect(await screen.findByText(/1 seguimiento vencido/)).toBeInTheDocument();
  });

  it("las pestañas se recorren con las flechas del teclado", async () => {
    const user = userEvent.setup();
    render(<DemoPage />);
    screen.getByRole("tab", { name: "Territorio" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "A quién visitar" })).toHaveAttribute("aria-selected", "true");
  });
});
