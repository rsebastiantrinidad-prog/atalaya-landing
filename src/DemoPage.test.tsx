import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DIC, NO_CLIENTES } from "./data/demo";
import { DemoPage } from "./DemoPage";

describe("página de la demo", () => {
  it("tiene su título, la vuelta a la portada y la cifra secundaria", () => {
    render(<DemoPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Demo de Atalaya" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Volver a la portada/ })).toHaveAttribute("href", "../");
    expect(screen.getByText("nuevos en Google Maps desde el último relevamiento")).toBeInTheDocument();
  });

  it("permite elegir cualquiera de los 121 comercios y ver su ficha", async () => {
    const user = userEvent.setup();
    render(<DemoPage />);
    const picker = screen.getByRole("combobox", { name: /Elegí un comercio/ });
    expect(within(picker).getAllByRole("option")).toHaveLength(DIC.length + 1);
    expect(new Set(DIC.map(d => d.name)).size).toBe(DIC.length);
    for (const rubro of ["Hotel", "Taller", "Cafetería", "Farmacia", "Panadería"]) {
      expect(DIC.some(d => d.name.startsWith(rubro + " "))).toBe(true);
    }
    await user.selectOptions(picker, String(DIC[0].id));
    expect(await screen.findByRole("article", { name: "Ficha de " + DIC[0].name })).toBeInTheDocument();
    expect(screen.getByTitle(/Google Maps · Centro/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /por WhatsApp/ })).toHaveAttribute("href", expect.stringMatching(/^https:\/\/wa.me\/5493513294903\?/));
  });

  it("no vuelve a cargar el mapa de Google al cambiar de pestaña", async () => {
    const user = userEvent.setup();
    render(<DemoPage />);
    const mapa = screen.getByTitle(/Google Maps · Centro/);
    await user.click(screen.getByRole("tab", { name: "A quién visitar" }));
    expect(mapa).not.toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Mapa" }));
    expect(screen.getByTitle(/Google Maps · Centro/)).toBe(mapa);
    expect(mapa).toBeVisible();
  });

  it("permite abrir un grupo y elegir un comercio del mapa", async () => {
    const user = userEvent.setup();
    const { container } = render(<DemoPage />);
    await user.click(screen.getAllByRole("button", { name: /comercios juntos/ })[0]);
    const shop = container.querySelectorAll(".map-group button")[1];
    const name = shop.textContent;
    await user.click(shop);
    expect(await screen.findByRole("article", { name: "Ficha de " + name })).toBeInTheDocument();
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
    screen.getByRole("tab", { name: "Mapa" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "A quién visitar" })).toHaveAttribute("aria-selected", "true");
  });
});
