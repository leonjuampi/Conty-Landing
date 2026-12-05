import { useRef, useState } from "react";

export type SectorPremio = {
  tipo: "premio";
  id: string;
  icono: string;
  titulo: string;
  descripcion: string;
  codigo?: string;
};

export type Sector =
  | { tipo: "seguir"; icono?: string }
  | SectorPremio;

type Props = {
  sectores: Sector[];
  intro?: string;
  forzarPremioEnIntento?: number;
};

const DURACION_MS = 4500;
const VUELTAS = 5;

export default function RuletaBlock({
  sectores,
  intro,
  forzarPremioEnIntento = 5,
}: Props) {
  const N = sectores.length;
  const anguloPorSector = 360 / N;

  const [rotation, setRotation] = useState(0);
  const [girando, setGirando] = useState(false);
  const [resultado, setResultado] = useState<SectorPremio | null>(null);
  const [intentos, setIntentos] = useState(0);
  const [mensajeNoPremio, setMensajeNoPremio] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const colorSector = (s: Sector, i: number): string => {
    if (s.tipo === "premio") return "var(--adv-dorado)";
    return i % 2 === 0 ? "var(--adv-bordo)" : "var(--adv-verde)";
  };

  const girar = () => {
    if (girando || resultado) return;

    const indicesPremios = sectores
      .map((s, i) => (s.tipo === "premio" ? i : -1))
      .filter((i) => i >= 0);

    const nuevoIntento = intentos + 1;
    let sectorGanadorIdx: number;
    if (nuevoIntento >= forzarPremioEnIntento && indicesPremios.length > 0) {
      sectorGanadorIdx = indicesPremios[Math.floor(Math.random() * indicesPremios.length)];
    } else {
      sectorGanadorIdx = Math.floor(Math.random() * N);
    }

    const rotationModTarget = ((N - sectorGanadorIdx) % N) * anguloPorSector;
    const jitter = (Math.random() - 0.5) * anguloPorSector * 0.6;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (((rotationModTarget + jitter) - currentMod + 360) % 360);
    const newRotation = rotation + VUELTAS * 360 + delta;

    setMensajeNoPremio(null);
    setGirando(true);
    setRotation(newRotation);
    setIntentos(nuevoIntento);

    timeoutRef.current = setTimeout(() => {
      const ganador = sectores[sectorGanadorIdx];
      setGirando(false);
      if (ganador.tipo === "premio") {
        setResultado(ganador);
      } else {
        setMensajeNoPremio("Seguí participando ✨");
      }
    }, DURACION_MS);
  };

  const reiniciar = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setGirando(false);
    setResultado(null);
    setIntentos(0);
    setMensajeNoPremio(null);
  };

  return (
    <div className="adv-ruleta">
      {intro && <p className="adv-ruleta-intro">{intro}</p>}

      <div className="adv-ruleta-arena">
        <div
          className="adv-ruleta-rueda-wrap"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: `transform ${DURACION_MS}ms cubic-bezier(0.17, 0.67, 0.21, 1.0)`,
          }}
        >
          <svg className="adv-ruleta-svg" viewBox="-110 -110 220 220" aria-hidden>
            {sectores.map((s, i) => {
              const r = 100;
              const inicio = -90 + anguloPorSector * i;
              const fin = -90 + anguloPorSector * (i + 1);
              const x1 = r * Math.cos((inicio * Math.PI) / 180);
              const y1 = r * Math.sin((inicio * Math.PI) / 180);
              const x2 = r * Math.cos((fin * Math.PI) / 180);
              const y2 = r * Math.sin((fin * Math.PI) / 180);
              const path = `M 0 0 L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

              const centroAngulo = -90 + anguloPorSector * (i + 0.5);
              const tx = 58 * Math.cos((centroAngulo * Math.PI) / 180);
              const ty = 58 * Math.sin((centroAngulo * Math.PI) / 180);
              const textoRotacion = centroAngulo + 90;

              const esPremio = s.tipo === "premio";
              const icono = esPremio
                ? s.icono
                : s.icono ?? ["❄", "⭐", "✦"][i % 3];
              const fontSize = esPremio ? 26 : 18;
              const textFill = esPremio ? "#4a2a00" : "var(--adv-crema)";

              return (
                <g key={i}>
                  <path
                    d={path}
                    fill={colorSector(s, i)}
                    stroke="rgba(0,0,0,0.3)"
                    strokeWidth="1"
                  />
                  <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${textoRotacion.toFixed(2)})`}>
                    <text
                      textAnchor="middle"
                      y={fontSize / 3}
                      style={{
                        fontSize: `${fontSize}px`,
                        fontFamily: "'Mountains of Christmas', cursive",
                        fontWeight: 700,
                        fill: textFill,
                      }}
                    >
                      {icono}
                    </text>
                  </g>
                </g>
              );
            })}

            <circle cx="0" cy="0" r="100" fill="none" stroke="var(--adv-dorado)" strokeWidth="4" />
            <circle cx="0" cy="0" r="18" fill="var(--adv-dorado)" stroke="#8b6b1a" strokeWidth="2" />
            <text
              textAnchor="middle"
              y="5"
              style={{ fontSize: "16px", fontFamily: "sans-serif" }}
            >
              🎄
            </text>
          </svg>
        </div>

        <svg className="adv-ruleta-flecha-svg" viewBox="-20 -18 40 32" aria-hidden>
          <polygon
            points="0,13 -14,-16 14,-16"
            fill="var(--adv-dorado)"
            stroke="#8b6b1a"
            strokeWidth="1.5"
          />
          <circle cx="0" cy="-12" r="3" fill="#8b6b1a" />
        </svg>
      </div>

      {!resultado && (
        <div className="adv-ruleta-controles">
          {mensajeNoPremio && !girando && (
            <p className="adv-ruleta-mensaje">{mensajeNoPremio}</p>
          )}
          <button
            type="button"
            className="adv-ruleta-btn"
            onClick={girar}
            disabled={girando}
          >
            {girando
              ? "Girando…"
              : intentos === 0
              ? "¡Girar!"
              : "Girar de nuevo"}
          </button>
          {intentos > 0 && !girando && (
            <p className="adv-ruleta-intentos">
              Intento {intentos}
            </p>
          )}
        </div>
      )}

      {resultado && (
        <div className="adv-ruleta-premio">
          <p className="adv-ruleta-premio-header">¡Ganaste! 🎉</p>
          <div className="adv-voucher">
            <div className="adv-voucher-header">
              <span className="adv-voucher-icono" aria-hidden>
                {resultado.icono}
              </span>
              <h3 className="adv-voucher-titulo">{resultado.titulo}</h3>
            </div>
            <p className="adv-voucher-desc">{resultado.descripcion}</p>
            {resultado.codigo && (
              <p className="adv-voucher-codigo">Código · {resultado.codigo}</p>
            )}
          </div>
          <button
            type="button"
            className="adv-ruleta-reset"
            onClick={reiniciar}
          >
            Jugar de nuevo
          </button>
        </div>
      )}
    </div>
  );
}
