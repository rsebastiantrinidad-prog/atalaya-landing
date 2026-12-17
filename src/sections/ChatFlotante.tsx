import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { Microisotipo } from "../brand";
import { EXTERNO, whatsapp } from "../links";
import { Icon } from "../ui";

const SALUDO_VISTO = "atalaya-chat-saludo";
const ESPERA_SALUDO = 8000; // ms antes de que el botón salude, una vez por visita
const ESCRIBIENDO = 900; // ms de "escribiendo…" antes de la primera respuesta

type Mensaje = { de: "atalaya" | "vos"; texto: string };

const PREGUNTA = "Hola. ¿Querés ampliar la información sobre Atalaya para tu zona? Contanos qué vendés y en qué zona.";
const DERIVA = "Gracias. Seguimos la conversación por WhatsApp, en otra pestaña.";

/**
 * Botón de chat flotante. Sin JavaScript es un enlace a WhatsApp; con JavaScript abre un chat corto
 * que pregunta si querés más información y, cuando escribís, lleva tu mensaje a WhatsApp.
 */
export function ChatFlotante() {
  const [abierto, setAbierto] = useState(false);
  const [saludo, setSaludo] = useState(false);
  const [escribiendo, setEscribiendo] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const boton = useRef<HTMLAnchorElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const panelId = useId();
  const tituloId = useId();

  // El botón saluda una sola vez por visita, si el chat no se abrió antes.
  useEffect(() => {
    if (sessionStorage.getItem(SALUDO_VISTO)) return;
    const t = window.setTimeout(() => setSaludo(true), ESPERA_SALUDO);
    return () => window.clearTimeout(t);
  }, []);

  // Al abrir por primera vez: "escribiendo…" y la pregunta.
  useEffect(() => {
    if (!abierto || mensajes.length) return;
    setEscribiendo(true);
    const t = window.setTimeout(() => {
      setEscribiendo(false);
      setMensajes([{ de: "atalaya", texto: PREGUNTA }]);
    }, ESCRIBIENDO);
    return () => window.clearTimeout(t);
  }, [abierto, mensajes.length]);

  useEffect(() => { if (abierto && !escribiendo) campo.current?.focus(); }, [abierto, escribiendo]);

  // Escape cierra el chat esté donde esté el foco (Safari no enfoca el enlace al tocarlo).
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") cerrar(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto]);

  function abrir() {
    sessionStorage.setItem(SALUDO_VISTO, "1");
    setSaludo(false);
    setAbierto(true);
  }

  function cerrar() {
    setAbierto(false);
    boton.current?.focus();
  }

  function cerrarSaludo() {
    sessionStorage.setItem(SALUDO_VISTO, "1");
    setSaludo(false);
  }

  function enviar(e?: FormEvent) {
    e?.preventDefault();
    const t = texto.trim();
    if (!t) return;
    window.open(whatsapp(t), "_blank", "noopener,noreferrer");
    setMensajes((m) => [...m, { de: "vos", texto: t }, { de: "atalaya", texto: DERIVA }]);
    setTexto("");
  }

  function teclas(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); enviar(); }
  }

  return (
    <div className="chat">
      {abierto && (
        <section id={panelId} className="chat-panel" role="dialog" aria-labelledby={tituloId}>
          <header className="chat-head">
            <Microisotipo size={34} />
            <div>
              <h2 id={tituloId} className="chat-title">Atalaya</h2>
              <p className="chat-sub">Te respondemos por WhatsApp</p>
            </div>
            <button type="button" className="chat-close" onClick={cerrar} aria-label="Cerrar el chat"><Icon name="close" size={18} /></button>
          </header>
          <ol className="chat-body" aria-live="polite">
            {mensajes.map((m, i) => <li key={i} className={`chat-msg chat-msg--${m.de}`}>{m.texto}</li>)}
            {escribiendo && <li className="chat-msg chat-msg--atalaya chat-typing"><span className="sr-only">Escribiendo…</span><i /><i /><i /></li>}
          </ol>
          <form className="chat-form" onSubmit={enviar}>
            <label className="sr-only" htmlFor={`${panelId}-texto`}>Tu mensaje</label>
            <textarea id={`${panelId}-texto`} ref={campo} rows={1} value={texto} placeholder="Escribí tu mensaje"
              onChange={(e) => setTexto(e.target.value)} onKeyDown={teclas} disabled={escribiendo} />
            <button type="submit" className="chat-send" disabled={!texto.trim()} aria-label="Enviar por WhatsApp"><Icon name="arrow" size={18} /></button>
          </form>
        </section>
      )}

      {saludo && !abierto && (
        <div className="chat-saludo" role="status">
          <button type="button" className="chat-saludo-text" onClick={abrir}>¿Querés ver cuántos comercios de tu zona todavía no te compran?</button>
          <button type="button" className="chat-saludo-close" onClick={cerrarSaludo} aria-label="Cerrar el aviso"><Icon name="close" size={14} /></button>
        </div>
      )}

      <a ref={boton} className="chat-launcher" href={whatsapp()} {...EXTERNO}
        aria-label={abierto ? "Cerrar el chat" : "Abrir el chat de Atalaya"} aria-expanded={abierto} aria-controls={abierto ? panelId : undefined}
        onClick={(e) => { e.preventDefault(); if (abierto) cerrar(); else abrir(); }}>
        <Icon name={abierto ? "close" : "whatsapp"} size={24} />
      </a>
    </div>
  );
}
