import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./App";

describe("landing", () => {
  it("aclara desde la portada que cada empresa elige su rubro", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "Cada comercio de tu zona, a la vista" })).toBeInTheDocument();
    expect(screen.getByText(/Atalaya te muestra en un mapa/)).toBeInTheDocument();
    expect(screen.getByText("Para quienes venden a otros negocios")).toBeInTheDocument();
    expect(screen.getByText(/almacenes, restaurantes, talleres/)).toBeInTheDocument();
    expect(screen.getByText(/15 comercios de distintos rubros/)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Cómo funciona" })[0]).toHaveAttribute("href", "#como-funciona");
    expect(screen.getAllByRole("link", { name: "Ver demo" })[0]).toHaveAttribute("href", "demo/");
  });

  it("agrupa tres pasos y ofrece contacto por WhatsApp", () => {
    render(<App />);
    expect(within(screen.getByRole("region", { name: /Cómo funciona Atalaya/ })).getAllByRole("heading", { level: 3 }).map(h => h.textContent)).toEqual([
      "Elegí dónde vender", "Encontrá posibles clientes", "Decidí a quién llamar",
    ]);
    const contact = screen.getByRole("link", { name: /por WhatsApp/ });
    expect(contact.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/5493513294903\?text=/);
    expect(screen.getByRole("link", { name: "Ver la demo" })).toHaveAttribute("href", "demo/");
  });

  it("cuenta la historia después de la pregunta y antes del contacto", () => {
    render(<App />);
    const story = screen.getByRole("region", { name: /¿Cuántos comercios/ });
    expect(within(story).getAllByRole("heading", { level: 3 }).map(h => h.textContent)).toEqual([
      "Los pedidos de siempre", "A dos cuadras de un cliente", "El primer mensaje", "Que un día te llamen a vos primero.",
    ]);
    expect(story.querySelectorAll(".story-inline [data-scene]")).toHaveLength(3);
  });

  it("abre WhatsApp en otra pestaña para no cerrar la landing", () => {
    render(<App />);
    const whatsapp = screen.getAllByRole("link").filter(a => a.getAttribute("href")?.startsWith("https://wa.me/"));
    expect(whatsapp.length).toBeGreaterThanOrEqual(3);
    for (const a of whatsapp) {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("aclara que las cifras son un ejemplo", () => {
    render(<App />);
    expect(screen.getByText(/De los 121 negocios del ejemplo, 45/)).toBeInTheDocument();
    expect(screen.getByText("76 posibles clientes")).toBeInTheDocument();
    expect(screen.getByText(/Ejemplo ilustrativo con datos inventados/)).toBeInTheDocument();
  });

  it("responde las preguntas frecuentes en desplegables, después de la historia", () => {
    const { container } = render(<App />);
    const faq = screen.getByRole("region", { name: "Preguntas frecuentes" });
    expect([...faq.querySelectorAll("details summary")].map(s => s.textContent)).toEqual([
      "¿Es para proveedores?", "¿En qué se diferencia de buscar en Google Maps?", "¿Atalaya sabe si un comercio abrió o cerró?",
    ]);
    expect(within(faq).getByText(/apareció en Google Maps o si ya no figura/)).toBeInTheDocument();
    const story = container.querySelector("#empezar")!;
    expect(story.compareDocumentPosition(faq) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("usa lenguaje cotidiano y mantiene la demo aparte", () => {
    const { container } = render(<App />);
    expect(screen.queryByRole("tab")).toBeNull();
    // La única excepción es la pregunta frecuente que aclara justamente que Atalaya no sabe si un comercio abrió o cerró.
    const copia = container.cloneNode(true) as HTMLElement;
    copia.querySelectorAll(".faq summary").forEach(s => s.remove());
    expect(copia.textContent).not.toMatch(/mercado|cartera|abrió|cerró|ya no aparece|Radar de Leads|Driven By People/i);
  });

  it("muestra los comercios de ejemplo sobre Google Maps y permite elegirlos", async () => {
    const user = userEvent.setup();
    render(<App />);
    const map = screen.getByRole("group", { name: /Comercios de ejemplo/ });
    expect(within(map).getByTitle(/Google Maps/).getAttribute("src")).toContain("www.google.com/maps");
    const pins = within(map).getAllByRole("button");
    expect(pins).toHaveLength(15);
    expect(within(map).getByRole("button", { name: /^Cafetería /, pressed: true })).toBeInTheDocument();
    expect(new Set(pins.map(pin => pin.title.split(" ")[0])).size).toBeGreaterThanOrEqual(6);
    await user.click(pins[0]);
    expect(screen.getByText(pins[0].title)).toBeInTheDocument();
  });
});
