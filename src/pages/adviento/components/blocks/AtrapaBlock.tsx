import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  intro?: string;
  objetivo?: number;
  maxCarbon?: number;
  duracionSeg?: number;
  mensajeExito?: string;
  hint?: string;
};

type Item = {
  id: number;
  x: number;
  y: number;
  vy: number;
  tipo: "regalo" | "carbon";
  emoji: string;
};

type Estado = "intro" | "jugando" | "ganado" | "perdido";

const REGALOS = ["🎁", "🎀", "🎄", "⭐", "🔔"];
const CARBONES = ["🪨", "💩"];

const CANASTA_ANCHO = 90;
const CANASTA_ALTO = 60;
const ITEM_TAM = 40;

export default function AtrapaBlock({
  intro = "Agarrá los regalos con la canasta. ¡Cuidado con el carbón del Grinch!",
  objetivo = 14,
  maxCarbon = 3,
  duracionSeg = 22,
  mensajeExito,
  hint = "Deslizá el dedo (o el mouse) para mover la canasta",
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [estado, setEstado] = useState<Estado>("intro");
  const [regalos, setRegalos] = useState(0);
  const [carbon, setCarbon] = useState(0);
  const [tiempo, setTiempo] = useState(duracionSeg);

  const canastaXRef = useRef(0.5);
  const itemsRef = useRef<Item[]>([]);
  const regalosRef = useRef(0);
  const carbonRef = useRef(0);
  const nextIdRef = useRef(1);
  const lastSpawnRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const sizeRef = useRef({ ancho: 320, alto: 480, dpr: 1 });
  const transcurridoRef = useRef(0);

  // Resize canvas con device pixel ratio
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      sizeRef.current = { ancho: rect.width, alto: rect.height, dpr };
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [estado]);

  const terminar = useCallback((ganado: boolean) => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    if (timerRef.current != null) clearInterval(timerRef.current);
    rafRef.current = null;
    timerRef.current = null;
    setEstado(ganado ? "ganado" : "perdido");
  }, []);

  const iniciar = useCallback(() => {
    setRegalos(0);
    setCarbon(0);
    setTiempo(duracionSeg);
    itemsRef.current = [];
    regalosRef.current = 0;
    carbonRef.current = 0;
    nextIdRef.current = 1;
    lastSpawnRef.current = 0;
    transcurridoRef.current = 0;
    canastaXRef.current = 0.5;
    setEstado("jugando");
  }, [duracionSeg]);

  // Game loop — arranca cuando entra en "jugando"
  useEffect(() => {
    if (estado !== "jugando") return;

    timerRef.current = window.setInterval(() => {
      setTiempo((t) => {
        if (t <= 1) {
          if (timerRef.current != null) clearInterval(timerRef.current);
          timerRef.current = null;
          queueMicrotask(() => {
            terminar(regalosRef.current >= objetivo && carbonRef.current < maxCarbon);
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;

    let ultimo = performance.now();

    const loop = (ahora: number) => {
      const dt = Math.min(50, ahora - ultimo);
      ultimo = ahora;
      transcurridoRef.current += dt;

      const { ancho, alto, dpr } = sizeRef.current;

      // Dificultad escalada por tiempo
      const progreso = Math.min(1, transcurridoRef.current / (duracionSeg * 1000));
      const spawnInterval = 520 - progreso * 180; // 520ms → 340ms
      const velBase = 180 + progreso * 120; // 180 → 300
      const ratioCarbon = 0.32 + progreso * 0.12; // 32% → 44%

      // Spawn
      lastSpawnRef.current += dt;
      if (lastSpawnRef.current >= spawnInterval) {
        lastSpawnRef.current = 0;
        const esCarbon = Math.random() < ratioCarbon;
        const emoji = esCarbon
          ? CARBONES[Math.floor(Math.random() * CARBONES.length)]
          : REGALOS[Math.floor(Math.random() * REGALOS.length)];
        itemsRef.current.push({
          id: nextIdRef.current++,
          x: Math.random() * (ancho - ITEM_TAM) + ITEM_TAM / 2,
          y: -ITEM_TAM,
          vy: velBase + Math.random() * 120,
          tipo: esCarbon ? "carbon" : "regalo",
          emoji,
        });
      }

      const canastaCx = canastaXRef.current * ancho;
      const canastaY = alto - CANASTA_ALTO - 10;

      // Update + colisión
      const quedan: Item[] = [];
      let ganoRegalo = 0;
      let ganoCarbon = 0;
      for (const it of itemsRef.current) {
        const nuevaY = it.y + (it.vy * dt) / 1000;
        const dentroCanasta =
          nuevaY + ITEM_TAM / 2 >= canastaY + 8 &&
          nuevaY - ITEM_TAM / 2 <= canastaY + CANASTA_ALTO &&
          Math.abs(it.x - canastaCx) <= CANASTA_ANCHO / 2 - 6;
        if (dentroCanasta) {
          if (it.tipo === "regalo") ganoRegalo++;
          else ganoCarbon++;
          continue;
        }
        if (nuevaY > alto + ITEM_TAM) continue;
        quedan.push({ ...it, y: nuevaY });
      }
      itemsRef.current = quedan;

      if (ganoRegalo > 0) {
        regalosRef.current += ganoRegalo;
        setRegalos(regalosRef.current);
        if (regalosRef.current >= objetivo) {
          terminar(true);
          return;
        }
      }
      if (ganoCarbon > 0) {
        carbonRef.current += ganoCarbon;
        setCarbon(carbonRef.current);
        if (carbonRef.current >= maxCarbon) {
          terminar(false);
          return;
        }
      }

      // Render canvas
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, ancho, alto);

      // Fondo gradiente
      const grd = ctx.createLinearGradient(0, 0, 0, alto);
      grd.addColorStop(0, "#0f2027");
      grd.addColorStop(0.6, "#203a43");
      grd.addColorStop(1, "#2c5364");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, ancho, alto);

      // Estrellitas (pseudoaleatorias)
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      const estrellas = [
        [0.12, 0.08], [0.72, 0.12], [0.33, 0.28], [0.88, 0.32],
        [0.21, 0.55], [0.6, 0.48], [0.9, 0.62], [0.08, 0.72],
        [0.48, 0.78], [0.78, 0.84],
      ];
      for (const [px, py] of estrellas) {
        ctx.beginPath();
        ctx.arc(px * ancho, py * alto, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Items
      ctx.font = `${ITEM_TAM - 2}px system-ui, -apple-system, "Segoe UI Emoji", "Apple Color Emoji"`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const it of itemsRef.current) {
        ctx.fillText(it.emoji, it.x, it.y);
      }

      // Canasta
      ctx.font = `52px system-ui, -apple-system, "Segoe UI Emoji", "Apple Color Emoji"`;
      ctx.fillText("🧺", canastaCx, canastaY + CANASTA_ALTO / 2);

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      if (timerRef.current != null) clearInterval(timerRef.current);
      rafRef.current = null;
      timerRef.current = null;
    };
  }, [estado, duracionSeg, maxCarbon, objetivo, terminar]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (estado !== "jugando") return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    canastaXRef.current = Math.max(0.1, Math.min(0.9, x));
  };

  return (
    <div className="adv-atrapa">
      {estado === "intro" && (
        <>
          <p className="adv-atrapa-intro">{intro}</p>
          <ul className="adv-atrapa-reglas">
            <li>🎁 Agarrá <strong>{objetivo}</strong> regalos</li>
            <li>🪨 No más de <strong>{maxCarbon}</strong> carbones</li>
            <li>⏱️ Tenés <strong>{duracionSeg}s</strong> — se pone más jodido con el tiempo</li>
          </ul>
          <button type="button" className="adv-atrapa-boton" onClick={iniciar}>
            Empezar
          </button>
          {hint && <p className="adv-atrapa-hint">{hint}</p>}
        </>
      )}

      {estado === "jugando" && (
        <>
          <div className="adv-atrapa-hud">
            <span className="adv-atrapa-chip">🎁 {regalos}/{objetivo}</span>
            <span className="adv-atrapa-chip">🪨 {carbon}/{maxCarbon}</span>
            <span className="adv-atrapa-chip">⏱️ {tiempo}s</span>
          </div>
          <div
            ref={wrapRef}
            className="adv-atrapa-area"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerMove}
          >
            <canvas ref={canvasRef} className="adv-atrapa-canvas" />
          </div>
        </>
      )}

      {estado === "ganado" && (
        <div className="adv-atrapa-final adv-atrapa-final-ok">
          <p className="adv-atrapa-final-titulo">¡Ganaste! 🎉</p>
          <p className="adv-atrapa-final-stats">
            {regalos} regalos, {carbon} carbones, {duracionSeg - tiempo}s
          </p>
          {mensajeExito && (
            <p className="adv-atrapa-final-msg">{mensajeExito}</p>
          )}
          <button type="button" className="adv-atrapa-boton" onClick={iniciar}>
            Otra vuelta
          </button>
        </div>
      )}

      {estado === "perdido" && (
        <div className="adv-atrapa-final adv-atrapa-final-ko">
          <p className="adv-atrapa-final-titulo">
            {carbon >= maxCarbon ? "¡El Grinch te ganó! 🎄" : "¡Se te fue el tiempo! ⏱️"}
          </p>
          <p className="adv-atrapa-final-stats">
            Agarraste {regalos} de {objetivo} regalos
          </p>
          <p className="adv-atrapa-final-msg">
            Dale otra — estos regalos son tuyos.
          </p>
          <button type="button" className="adv-atrapa-boton" onClick={iniciar}>
            Otra vuelta
          </button>
        </div>
      )}
    </div>
  );
}
