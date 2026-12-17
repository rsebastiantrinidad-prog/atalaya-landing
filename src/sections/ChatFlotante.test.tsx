import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ChatFlotante } from "./ChatFlotante";

describe("chat flotante", () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => vi.useRealTimers());

  it("sin JavaScript es un enlace a WhatsApp que abre en otra pestaña", () => {
    render(<ChatFlotante />);
    const boton = screen.getByRole("link", { name: "Abrir el chat de Atalaya" });
    expect(boton).toHaveAttribute("href", expect.stringMatching(/^https:\/\/wa\.me\/5493513294903\?text=/));
    expect(boton).toHaveAttribute("target", "_blank");
    expect(boton).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("pregunta si querés más información y lleva lo que escribís a WhatsApp", async () => {
    const abrir = vi.spyOn(window, "open").mockReturnValue(null);
    const user = userEvent.setup();
    render(<ChatFlotante />);
    await user.click(screen.getByRole("link", { name: "Abrir el chat de Atalaya" }));
    expect(screen.getByRole("dialog", { name: "Atalaya" })).toBeInTheDocument();
    expect(await screen.findByText(/¿Querés ampliar la información sobre Atalaya/, {}, { timeout: 2000 })).toBeInTheDocument();

    const campo = screen.getByRole("textbox", { name: "Tu mensaje" });
    expect(screen.getByRole("button", { name: "Enviar por WhatsApp" })).toBeDisabled();
    await user.type(campo, "Vendo artículos de limpieza en Nueva Córdoba{Enter}");

    expect(abrir).toHaveBeenCalledWith(
      "https://wa.me/5493513294903?text=" + encodeURIComponent("Vendo artículos de limpieza en Nueva Córdoba"),
      "_blank", "noopener,noreferrer",
    );
    expect(screen.getByText("Vendo artículos de limpieza en Nueva Córdoba")).toBeInTheDocument();
    expect(screen.getByText(/Seguimos la conversación por WhatsApp/)).toBeInTheDocument();
    expect(campo).toHaveValue("");
    abrir.mockRestore();
  });

  it("se cierra con Escape y devuelve el foco al botón", async () => {
    const user = userEvent.setup();
    render(<ChatFlotante />);
    const boton = screen.getByRole("link", { name: "Abrir el chat de Atalaya" });
    await user.click(boton);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(boton).toHaveFocus();
  });

  it("saluda una sola vez por visita", () => {
    vi.useFakeTimers();
    const { unmount } = render(<ChatFlotante />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(8000); });
    expect(screen.getByRole("status")).toHaveTextContent(/cuántos comercios de tu zona/);
    act(() => { screen.getByRole("button", { name: "Cerrar el aviso" }).click(); });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    unmount();
    render(<ChatFlotante />);
    act(() => { vi.advanceTimersByTime(8000); });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
