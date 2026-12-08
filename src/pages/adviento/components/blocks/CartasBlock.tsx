import { useMemo, useState } from "react";

export type Carta = {
  id: string;
  icono: string;
  mensaje: string;
};

type Props = {
  intro?: string;
  cartas: Carta[];
  cantidadAElegir?: number;
  mensajeFinal?: string;
};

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

export default function CartasBlock({
  intro,
  cartas,
  cantidadAElegir = 3,
  mensajeFinal = "Guardá estas tres. Van para vos esta semana ✨",
}: Props) {
  const [seed, setSeed] = useState(() => Date.now());
  const [reveladas, setReveladas] = useState<Set<string>>(() => new Set());

  const cartasBarajadas = useMemo(
    () => mezclar(cartas, seed),
    [cartas, seed]
  );

  const totalElegidas = reveladas.size;
  const completado = totalElegidas >= cantidadAElegir;

  const elegir = (id: string) => {
    if (reveladas.has(id)) return;
    if (completado) return;
    setReveladas((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const reiniciar = () => {
    setSeed(Date.now());
    setReveladas(new Set());
  };

  return (
    <div className="adv-cartas">
      {intro && <p className="adv-cartas-intro">{intro}</p>}

      <div className="adv-cartas-header">
        <span className="adv-cartas-contador">
          {totalElegidas} / {cantidadAElegir} cartas elegidas
        </span>
      </div>

      <div className="adv-cartas-tablero">
        {cartasBarajadas.map((c) => {
          const estaRevelada = reveladas.has(c.id);
          const bloqueada = completado && !estaRevelada;
          return (
            <button
              key={c.id}
              type="button"
              className={`adv-carta ${estaRevelada ? "revelada" : ""} ${
                bloqueada ? "bloqueada" : ""
              }`}
              onClick={() => elegir(c.id)}
              aria-label={estaRevelada ? c.mensaje : "Carta boca abajo"}
              disabled={bloqueada}
            >
              <div className="adv-carta-inner">
                <div className="adv-carta-cara adv-carta-dorso">
                  <div className="adv-carta-dorso-adorno">
                    <span>❅</span>
                    <span className="adv-carta-estrella">✦</span>
                    <span>❅</span>
                  </div>
                  <div className="adv-carta-dorso-marco" />
                </div>
                <div className="adv-carta-cara adv-carta-frente">
                  <span className="adv-carta-icono">{c.icono}</span>
                  <p className="adv-carta-mensaje">{c.mensaje}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {completado && (
        <div className="adv-cartas-final">
          <p className="adv-cartas-final-msg">{mensajeFinal}</p>
          <button
            type="button"
            className="adv-cartas-reset"
            onClick={reiniciar}
          >
            Barajar de nuevo
          </button>
        </div>
      )}
    </div>
  );
}
