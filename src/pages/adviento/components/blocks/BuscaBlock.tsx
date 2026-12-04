import { useMemo, useState, type ReactNode } from "react";

type Props = {
  objetivo: string;
  cantidad: number;
  distractores?: string[];
  intro?: string;
  hint?: string;
  children?: ReactNode;
  mensajeExito?: string;
};

const DISTRACTORES_DEFAULT = [
  "🎄",
  "🎅",
  "⛄",
  "🔔",
  "🎁",
  "⭐",
  "🕯️",
  "🧦",
  "🍪",
  "🎀",
  "❄️",
  "🌟",
];

function mezclar<T>(arr: T[], seed: number): T[] {
  const copia = [...arr];
  let s = seed;
  for (let i = copia.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export default function BuscaBlock({
  objetivo,
  cantidad,
  distractores = DISTRACTORES_DEFAULT,
  intro,
  hint = "Tocá los que encuentres",
  children,
  mensajeExito,
}: Props) {
  const [seed, setSeed] = useState(() => Date.now());
  const [encontrados, setEncontrados] = useState<Set<number>>(() => new Set());

  const { celdas, indicesObjetivo } = useMemo(() => {
    const COLUMNAS = 7;
    const FILAS = 8;
    const TOTAL = COLUMNAS * FILAS;

    const indices = Array.from({ length: TOTAL }, (_, i) => i);
    const mezclados = mezclar(indices, seed);
    const indicesObj = new Set(mezclados.slice(0, cantidad));

    const celdas: { emoji: string; esObjetivo: boolean }[] = [];
    for (let i = 0; i < TOTAL; i++) {
      if (indicesObj.has(i)) {
        celdas.push({ emoji: objetivo, esObjetivo: true });
      } else {
        const d = distractores[(i * 7 + seed) % distractores.length];
        celdas.push({ emoji: d, esObjetivo: false });
      }
    }
    return { celdas, indicesObjetivo: indicesObj };
  }, [seed, objetivo, cantidad, distractores]);

  const total = cantidad;
  const completado = encontrados.size === total;

  const tocar = (idx: number) => {
    if (completado) return;
    if (!indicesObjetivo.has(idx)) return;
    if (encontrados.has(idx)) return;
    setEncontrados((prev) => {
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
  };

  const reiniciar = () => {
    setSeed(Date.now());
    setEncontrados(new Set());
  };

  return (
    <div className="adv-busca">
      {intro && <p className="adv-busca-intro">{intro}</p>}

      <div className="adv-busca-header">
        <span className="adv-busca-contador">
          {encontrados.size} / {total} {objetivo}
        </span>
        <span className="adv-busca-hint">{hint}</span>
      </div>

      <div
        className={`adv-busca-tablero ${completado ? "completado" : ""}`}
        role="grid"
        aria-label={`Encontrá los ${cantidad} ${objetivo} escondidos`}
      >
        {celdas.map((c, i) => {
          const found = encontrados.has(i);
          return (
            <button
              key={i}
              type="button"
              className={`adv-busca-celda ${found ? "encontrado" : ""}`}
              onClick={() => tocar(i)}
              aria-label={found ? "Encontrado" : "Celda"}
              tabIndex={completado ? -1 : 0}
            >
              <span className="adv-busca-emoji">{c.emoji}</span>
            </button>
          );
        })}
      </div>

      {completado && (
        <div className="adv-busca-exito">
          {mensajeExito && <p className="adv-busca-exito-msg">{mensajeExito}</p>}
          {children && <div className="adv-busca-recompensa">{children}</div>}
          <button type="button" className="adv-busca-reset" onClick={reiniciar}>
            Jugar de nuevo
          </button>
        </div>
      )}
    </div>
  );
}
