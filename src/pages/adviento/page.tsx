import { useEffect, useMemo, useState } from "react";
import "./adviento.css";
import Snow from "./components/Snow";
import Lights from "./components/Lights";
import Door from "./components/Door";
import DayModal from "./components/DayModal";
import EscenaNavidad from "./components/EscenaNavidad";
import { DIA_DEMO, DIAS, obtenerDia, type Day } from "./content/dias";
import {
  cargarAbiertos,
  diaDisponible,
  guardarAbierto,
  ULTIMO_DIA,
} from "./lib/fechas";

const FRASES_BLOQUEADO = [
  "Aún no es el momento ✨",
  "Un poquito más de paciencia, amor",
  "Este día todavía está envuelto",
  "Shhh… todavía no se puede espiar",
  "Volvé el día que corresponde 💌",
];

function variantePara(numero: number): "bordo" | "verde" | "dorado" {
  if (numero === 25) return "dorado";
  return numero % 2 === 0 ? "verde" : "bordo";
}

function leerParams(): { diaDirecto: number | null; demo: boolean; dev: boolean } {
  if (typeof window === "undefined")
    return { diaDirecto: null, demo: false, dev: false };
  const p = new URLSearchParams(window.location.search);
  const dia = p.get("dia");
  return {
    diaDirecto: dia ? parseInt(dia, 10) : null,
    demo: p.get("demo") === "1",
    dev: p.get("dev") === "1" || p.get("preview") === "1",
  };
}

export default function AdvientoPage() {
  const [abiertos, setAbiertos] = useState<Set<number>>(() => new Set());
  const [diaActivo, setDiaActivo] = useState<Day | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [ahora, setAhora] = useState<Date>(() => new Date());
  const [params] = useState(() => leerParams());
  const [bypass, setBypass] = useState(() => params.dev);

  useEffect(() => {
    setAbiertos(cargarAbiertos());
  }, []);

  useEffect(() => {
    if (params.demo) {
      setDiaActivo(DIA_DEMO);
      return;
    }
    if (params.diaDirecto !== null) {
      const d = obtenerDia(params.diaDirecto);
      if (d) setDiaActivo(d);
    }
  }, [params]);

  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    document.title = "Adviento · Para vos, Tuty";
  }, []);

  const puertas = useMemo(
    () =>
      DIAS.map((d) => {
        const disponible = diaDisponible(d.numero, ahora, bypass);
        const yaAbierto = abiertos.has(d.numero);
        const estado = !disponible
          ? ("bloqueado" as const)
          : yaAbierto
          ? ("abierto" as const)
          : ("disponible" as const);
        return { numero: d.numero, estado, variant: variantePara(d.numero) };
      }),
    [abiertos, ahora, bypass]
  );

  const abrirDia = (numero: number) => {
    const d = obtenerDia(numero);
    if (!d) return;
    setDiaActivo(d);
    setAbiertos(guardarAbierto(numero));
  };

  const mostrarMensajeBloqueado = () => {
    const frase =
      FRASES_BLOQUEADO[Math.floor(Math.random() * FRASES_BLOQUEADO.length)];
    setToast(frase);
  };

  return (
    <div className="adv-root">
      <Snow />
      <Lights />
      <div className="adv-garland" aria-hidden />
      <EscenaNavidad />

      <header className="adv-header">
        <svg className="adv-star" viewBox="0 0 64 64" aria-hidden>
          <defs>
            <radialGradient id="adv-star-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff8d0" />
              <stop offset="100%" stopColor="#d4af37" />
            </radialGradient>
          </defs>
          <polygon
            points="32,2 39,24 62,24 43,38 50,60 32,46 14,60 21,38 2,24 25,24"
            fill="url(#adv-star-grad)"
            stroke="#8b6b1a"
            strokeWidth="1"
          />
        </svg>
        <h1 className="adv-title">Calendario de Adviento</h1>
        <p className="adv-subtitle">Para vos, Tuty · del 1 al 25 de diciembre</p>
        <p className="adv-hint">Abrí la puertita del día que corresponde</p>
      </header>

      <div className="adv-grid-wrap">
        <main className="adv-grid" aria-label="Días del calendario">
          {puertas.map((p) => (
            <Door
              key={p.numero}
              numero={p.numero}
              estado={p.estado}
              variant={p.variant}
              onAbrir={abrirDia}
              onBloqueado={mostrarMensajeBloqueado}
            />
          ))}
        </main>
      </div>

      <footer className="adv-footer">
        Hecho con amor hasta el {ULTIMO_DIA} de diciembre · ♥
      </footer>

      {diaActivo && (
        <DayModal dia={diaActivo} onCerrar={() => setDiaActivo(null)} />
      )}

      {toast && <div className="adv-toast">{toast}</div>}

      {(import.meta.env.DEV || params.dev) && (
        <div className="adv-preview-panel" aria-label="Panel de preview">
          <span className="adv-preview-badge">
            {bypass ? "🔓 Modo preview" : "🔒 Modo normal"}
          </span>
          <button
            type="button"
            className="adv-preview-btn"
            onClick={() => setBypass((v) => !v)}
          >
            {bypass ? "Volver al gating por fecha" : "Desbloquear todos los días"}
          </button>
          <button
            type="button"
            className="adv-preview-btn"
            onClick={() => setDiaActivo(DIA_DEMO)}
          >
            Ver día DEMO (todos los bloques)
          </button>
        </div>
      )}
    </div>
  );
}
