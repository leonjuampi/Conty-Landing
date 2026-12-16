import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  intro?: string;
  personajeSrc: string;
  duracionSeg?: number;
  mensajeExito?: string;
};

type Estado = "intro" | "jugando" | "ganado" | "perdido";

type ItemTipo =
  | "regalo-chico"
  | "regalo-grande"
  | "obstaculo"
  | "corazon"
  | "turbo-pu"
  | "casa";

type Item = {
  id: number;
  lane: -1 | 0 | 1; // -1 izq, 0 centro, 1 der
  z: number; // profundidad: Z_MAX lejos → 0 cerca → negativo detrás
  tipo: ItemTipo;
  recogido?: boolean;
  entregada?: boolean;
  offsetLateral?: number; // casas: sobresalen al costado (-1.8 / 1.8)
};

const VIDA_MAX = 100;
const TURBO_MAX = 100;
const SALTO_DURACION = 900;
const TURBO_DURACION = 3000;
const Z_MAX = 100;
const Z_COLISION = 4;

const EMOJIS: Record<ItemTipo, string> = {
  "regalo-chico": "🎁",
  "regalo-grande": "🎀",
  obstaculo: "👹",
  corazon: "❤️",
  "turbo-pu": "⚡",
  casa: "🏠",
};

async function cargarImagenSinFondo(src: string): Promise<HTMLCanvasElement> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
  });
  const cv = document.createElement("canvas");
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const ctx = cv.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, cv.width, cv.height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240) {
      d[i + 3] = 0;
    }
  }
  ctx.putImageData(data, 0, 0);
  return cv;
}

// Proyecta coordenadas de mundo (lane_x, z) a pantalla
function proyectar(
  laneX: number,
  z: number,
  ancho: number,
  horizonY: number,
  playerY: number
) {
  // t: 0 (cerca, player) → 1 (lejos, horizonte)
  const t = Math.max(0, Math.min(1, z / Z_MAX));
  // curva no lineal para intensificar la cercanía
  const tc = Math.pow(t, 0.85);
  const y = playerY + (horizonY - playerY) * tc;
  // ancho entre carriles crece hacia abajo
  const lanePix = (ancho * 0.28) * (1 - tc) + (ancho * 0.065) * tc;
  const centerX = ancho / 2;
  const x = centerX + laneX * lanePix;
  const scale = 1 - 0.85 * tc; // 1 cerca → 0.15 lejos
  return { x, y, scale };
}

export default function CarreraBlock({
  intro = "Subite al trineo conmigo. 60 segundos, juntá regalos, esquivá al Grinch y entregá en las casas 🎄",
  personajeSrc,
  duracionSeg = 60,
  mensajeExito,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const personajeImgRef = useRef<HTMLCanvasElement | null>(null);

  const [estado, setEstado] = useState<Estado>("intro");
  const [puntos, setPuntos] = useState(0);
  const [entregas, setEntregas] = useState(0);
  const [inventario, setInventario] = useState(0);
  const [vida, setVida] = useState(VIDA_MAX);
  const [turbo, setTurbo] = useState(0);
  const [tiempo, setTiempo] = useState(duracionSeg);

  const laneRef = useRef<-1 | 0 | 1>(0);
  const laneSuaveRef = useRef<number>(0); // interpolación suave entre carriles
  const saltandoHastaRef = useRef(0);
  const turboHastaRef = useRef(0);
  const turboMostradoHastaRef = useRef(0);
  const invulnerableHastaRef = useRef(0);
  const vidaRef = useRef(VIDA_MAX);
  const puntosRef = useRef(0);
  const entregasRef = useRef(0);
  const inventarioRef = useRef(0);
  const turboMedidaRef = useRef(0);
  const ultimoZPorLaneRef = useRef<Record<-1 | 0 | 1, number>>({ "-1": Z_MAX, "0": Z_MAX, "1": Z_MAX } as unknown as Record<-1 | 0 | 1, number>);
  const feedbackRef = useRef<{ texto: string; hasta: number; color: string } | null>(null);
  const itemsRef = useRef<Item[]>([]);
  const nextIdRef = useRef(1);
  const lastSpawnRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const sizeRef = useRef({ ancho: 320, alto: 560, dpr: 1 });
  const transcurridoRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);
  const copoRef = useRef<{ x: number; y: number; r: number; vy: number }[]>([]);
  const scrollRayasRef = useRef(0);
  const scrollLineasRef = useRef(0);
  const shakeRef = useRef(0);

  // Carga personaje
  useEffect(() => {
    let cancelado = false;
    cargarImagenSinFondo(personajeSrc).then((cv) => {
      if (!cancelado) personajeImgRef.current = cv;
    }).catch(() => {});
    return () => { cancelado = true; };
  }, [personajeSrc]);

  // Resize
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
    setPuntos(0);
    setEntregas(0);
    setInventario(0);
    setVida(VIDA_MAX);
    setTurbo(0);
    setTiempo(duracionSeg);
    laneRef.current = 0;
    laneSuaveRef.current = 0;
    saltandoHastaRef.current = 0;
    turboHastaRef.current = 0;
    turboMostradoHastaRef.current = 0;
    invulnerableHastaRef.current = 0;
    vidaRef.current = VIDA_MAX;
    puntosRef.current = 0;
    entregasRef.current = 0;
    inventarioRef.current = 0;
    turboMedidaRef.current = 0;
    itemsRef.current = [];
    nextIdRef.current = 1;
    lastSpawnRef.current = 0;
    scrollRayasRef.current = 0;
    scrollLineasRef.current = 0;
    shakeRef.current = 0;
    transcurridoRef.current = 0;
    ultimoZPorLaneRef.current = { "-1": Z_MAX, "0": Z_MAX, "1": Z_MAX } as unknown as Record<-1 | 0 | 1, number>;
    feedbackRef.current = null;
    copoRef.current = Array.from({ length: 50 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.5,
      vy: 20 + Math.random() * 50,
    }));
    setEstado("jugando");
  }, [duracionSeg]);

  // Game loop
  useEffect(() => {
    if (estado !== "jugando") return;

    timerRef.current = window.setInterval(() => {
      setTiempo((t) => {
        if (t <= 1) {
          if (timerRef.current != null) clearInterval(timerRef.current);
          timerRef.current = null;
          queueMicrotask(() => terminar(true));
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
      const horizonY = alto * 0.42;
      const playerY = alto * 0.82;
      const progreso = Math.min(1, transcurridoRef.current / (duracionSeg * 1000));
      const turboActivo = ahora < turboHastaRef.current;
      const saltando = ahora < saltandoHastaRef.current;

      // Velocidad del mundo (z por segundo)
      const velBase = 32 + progreso * 22;
      const vel = turboActivo ? velBase * 1.7 : velBase;

      // Interpolar carril suave
      const targetLane = laneRef.current;
      const cur = laneSuaveRef.current;
      laneSuaveRef.current = cur + (targetLane - cur) * Math.min(1, dt / 90);

      // Scrolls para fondo / líneas
      scrollRayasRef.current = (scrollRayasRef.current + (vel * dt) / 1000) % 100;
      scrollLineasRef.current = (scrollLineasRef.current + (vel * dt) / 1000) % 20;

      // Copos
      for (const c of copoRef.current) {
        c.y += (c.vy * dt) / 1000 / alto;
        c.x += (Math.sin(ahora / 800 + c.r) * 0.0005);
        if (c.y > 1) { c.y = -0.02; c.x = Math.random(); }
      }

      // Spawn — con separación mínima por carril para evitar superposición
      const spawnInterval = Math.max(380, 760 - progreso * 240);
      const MIN_Z_GAP = 22; // distancia mínima entre items del mismo carril
      lastSpawnRef.current += dt;
      // Actualizar último z por carril a medida que los items avanzan
      const ultimoZ = ultimoZPorLaneRef.current as unknown as Record<string, number>;
      ultimoZ["-1"] = Math.max(ultimoZ["-1"] - (vel * dt) / 1000, -20);
      ultimoZ["0"] = Math.max(ultimoZ["0"] - (vel * dt) / 1000, -20);
      ultimoZ["1"] = Math.max(ultimoZ["1"] - (vel * dt) / 1000, -20);

      if (lastSpawnRef.current >= spawnInterval) {
        lastSpawnRef.current = 0;
        const r = Math.random();
        let tipo: ItemTipo;
        if (r < 0.42) tipo = "regalo-chico";
        else if (r < 0.58) tipo = "regalo-grande";
        else if (r < 0.78) tipo = "obstaculo";
        else if (r < 0.9) tipo = "casa";
        else if (r < 0.96) tipo = "corazon";
        else tipo = "turbo-pu";

        let lane: -1 | 0 | 1 | null = null;
        let offsetLateral = 0;
        if (tipo === "casa") {
          const candidatos: (-1 | 1)[] = [-1, 1];
          const libres = candidatos.filter((l) => Z_MAX - ultimoZ[String(l)] >= MIN_Z_GAP);
          if (libres.length > 0) {
            lane = libres[Math.floor(Math.random() * libres.length)];
            offsetLateral = lane * 0.9;
          }
        } else {
          const candidatos: (-1 | 0 | 1)[] = [-1, 0, 1];
          const libres = candidatos.filter((l) => Z_MAX - ultimoZ[String(l)] >= MIN_Z_GAP);
          if (libres.length > 0) {
            lane = libres[Math.floor(Math.random() * libres.length)];
          }
        }

        if (lane !== null) {
          itemsRef.current.push({
            id: nextIdRef.current++,
            lane,
            z: Z_MAX,
            tipo,
            offsetLateral,
          });
          ultimoZ[String(lane)] = Z_MAX;
        }
      }

      // Update items + colisiones
      const quedan: Item[] = [];
      const playerLane = laneRef.current;
      for (const it of itemsRef.current) {
        it.z -= (vel * dt) / 1000;

        // Colisión al pasar por z cercano (solo items de carril, no casas)
        if (
          it.tipo !== "casa" &&
          !it.recogido &&
          it.z < Z_COLISION &&
          it.z > -Z_COLISION * 0.5 &&
          it.lane === playerLane
        ) {
          if (it.tipo === "regalo-chico") {
            puntosRef.current += turboActivo ? 20 : 10;
            inventarioRef.current = Math.min(9, inventarioRef.current + 1);
            turboMedidaRef.current = Math.min(TURBO_MAX, turboMedidaRef.current + 6);
            setPuntos(puntosRef.current);
            setInventario(inventarioRef.current);
            setTurbo(turboMedidaRef.current);
            it.recogido = true;
            feedbackRef.current = { texto: "+10", hasta: ahora + 600, color: "#4caf50" };
            continue;
          }
          if (it.tipo === "regalo-grande") {
            puntosRef.current += turboActivo ? 50 : 25;
            inventarioRef.current = Math.min(9, inventarioRef.current + 2);
            turboMedidaRef.current = Math.min(TURBO_MAX, turboMedidaRef.current + 14);
            setPuntos(puntosRef.current);
            setInventario(inventarioRef.current);
            setTurbo(turboMedidaRef.current);
            it.recogido = true;
            feedbackRef.current = { texto: "+25", hasta: ahora + 600, color: "#4caf50" };
            continue;
          }
          if (it.tipo === "corazon") {
            vidaRef.current = Math.min(VIDA_MAX, vidaRef.current + 25);
            setVida(vidaRef.current);
            it.recogido = true;
            continue;
          }
          if (it.tipo === "turbo-pu") {
            turboMedidaRef.current = TURBO_MAX;
            setTurbo(TURBO_MAX);
            it.recogido = true;
            continue;
          }
          if (it.tipo === "obstaculo") {
            if (!saltando && ahora > invulnerableHastaRef.current) {
              vidaRef.current -= 18;
              setVida(vidaRef.current);
              invulnerableHastaRef.current = ahora + 900;
              shakeRef.current = 12;
              if (vidaRef.current <= 0) {
                terminar(false);
                return;
              }
            }
          }
        }

        if (it.z < -8) continue;
        quedan.push(it);
      }
      itemsRef.current = quedan;

      // ========= RENDER =========
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const shake = shakeRef.current;
      shakeRef.current = Math.max(0, shake - dt * 0.05);
      const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      const sy = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      ctx.save();
      ctx.translate(sx, sy);

      // CIELO
      const cielo = ctx.createLinearGradient(0, 0, 0, horizonY + 20);
      cielo.addColorStop(0, "#0a1830");
      cielo.addColorStop(0.5, "#1c3461");
      cielo.addColorStop(1, "#3b5a8c");
      ctx.fillStyle = cielo;
      ctx.fillRect(0, 0, ancho, horizonY + 20);

      // LUNA
      ctx.fillStyle = "rgba(255, 248, 220, 0.9)";
      ctx.beginPath();
      ctx.arc(ancho * 0.82, horizonY * 0.3, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 248, 220, 0.15)";
      ctx.beginPath();
      ctx.arc(ancho * 0.82, horizonY * 0.3, 34, 0, Math.PI * 2);
      ctx.fill();

      // ESTRELLAS
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      const estrellas = [
        [0.08, 0.06], [0.22, 0.12], [0.35, 0.05], [0.5, 0.09],
        [0.65, 0.04], [0.92, 0.2], [0.12, 0.22], [0.42, 0.18],
        [0.75, 0.1], [0.3, 0.3], [0.55, 0.26],
      ];
      for (const [px, py] of estrellas) {
        ctx.beginPath();
        ctx.arc(px * ancho, py * horizonY, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // MONTAÑAS lejanas detrás del horizonte
      ctx.fillStyle = "#162b4d";
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= ancho; x += 40) {
        const h = 24 + Math.sin(x * 0.04) * 10 + ((x * 7) % 18);
        ctx.lineTo(x, horizonY - h);
      }
      ctx.lineTo(ancho, horizonY);
      ctx.closePath();
      ctx.fill();

      // SUELO nevado
      const suelo = ctx.createLinearGradient(0, horizonY, 0, alto);
      suelo.addColorStop(0, "#c8d9e8");
      suelo.addColorStop(1, "#eaf2fa");
      ctx.fillStyle = suelo;
      ctx.fillRect(0, horizonY, ancho, alto - horizonY);

      // CARRETERA (trapecio en perspectiva)
      const carreteraArribaW = ancho * 0.18;
      const carreteraAbajoW = ancho * 0.95;
      const carreteraGrd = ctx.createLinearGradient(0, horizonY, 0, alto);
      carreteraGrd.addColorStop(0, "#9eb1c4");
      carreteraGrd.addColorStop(1, "#7f95ab");
      ctx.fillStyle = carreteraGrd;
      ctx.beginPath();
      ctx.moveTo(ancho / 2 - carreteraArribaW / 2, horizonY);
      ctx.lineTo(ancho / 2 + carreteraArribaW / 2, horizonY);
      ctx.lineTo(ancho / 2 + carreteraAbajoW / 2, alto);
      ctx.lineTo(ancho / 2 - carreteraAbajoW / 2, alto);
      ctx.closePath();
      ctx.fill();

      // LÍNEAS DE CARRIL (segmentos en perspectiva)
      // Dibujo dos líneas divisorias (entre -1/0 y 0/1)
      for (const laneBorde of [-0.5, 0.5]) {
        for (let seg = 0; seg < 12; seg++) {
          const zBase = seg * (Z_MAX / 12) - scrollLineasRef.current * (Z_MAX / 240) * 12;
          const z1 = ((zBase + Z_MAX) % Z_MAX);
          const z2 = z1 - Z_MAX / 24;
          if (z2 < 0) continue;
          const p1 = proyectar(laneBorde, z1, ancho, horizonY, playerY);
          const p2 = proyectar(laneBorde, z2, ancho, horizonY, playerY);
          const ancho1 = 2 + (1 - z1 / Z_MAX) * 5;
          const ancho2 = 2 + (1 - z2 / Z_MAX) * 5;
          ctx.fillStyle = "rgba(255,255,255,0.75)";
          ctx.beginPath();
          ctx.moveTo(p1.x - ancho1 / 2, p1.y);
          ctx.lineTo(p1.x + ancho1 / 2, p1.y);
          ctx.lineTo(p2.x + ancho2 / 2, p2.y);
          ctx.lineTo(p2.x - ancho2 / 2, p2.y);
          ctx.closePath();
          ctx.fill();
        }
      }

      // BORDES ROJOS de la carretera
      ctx.strokeStyle = "#b22222";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ancho / 2 - carreteraArribaW / 2, horizonY);
      ctx.lineTo(ancho / 2 - carreteraAbajoW / 2, alto);
      ctx.moveTo(ancho / 2 + carreteraArribaW / 2, horizonY);
      ctx.lineTo(ancho / 2 + carreteraAbajoW / 2, alto);
      ctx.stroke();

      // PINOS LATERALES — dibujo varios en z decreciente
      const pinosZ: number[] = [];
      for (let i = 0; i < 14; i++) {
        const offset = (i * (Z_MAX / 14) - scrollRayasRef.current * 0.6) % Z_MAX;
        pinosZ.push(((offset % Z_MAX) + Z_MAX) % Z_MAX);
      }
      // ordenar de lejos a cerca
      const pinosOrdenados = [...pinosZ].sort((a, b) => b - a);
      for (const z of pinosOrdenados) {
        // izquierda
        const pI = proyectar(-1.9, z, ancho, horizonY, playerY);
        dibujarPino(ctx, pI.x, pI.y, pI.scale);
        // derecha
        const pD = proyectar(1.9, z, ancho, horizonY, playerY);
        dibujarPino(ctx, pD.x, pD.y, pD.scale);
      }

      // COPOS
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      for (const c of copoRef.current) {
        ctx.beginPath();
        ctx.arc(c.x * ancho, c.y * alto, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // RAYAS DE VELOCIDAD en turbo
      if (turboActivo) {
        ctx.strokeStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = 2;
        const cx = ancho / 2;
        for (let i = 0; i < 20; i++) {
          const angulo = (i / 20) * Math.PI * 2;
          const r1 = 20 + ((scrollRayasRef.current * 2 + i * 50) % 160);
          const r2 = r1 + 40;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angulo) * r1, horizonY + Math.sin(angulo) * r1);
          ctx.lineTo(cx + Math.cos(angulo) * r2, horizonY + Math.sin(angulo) * r2);
          ctx.stroke();
        }
      }

      // ITEMS — ordenar por z descendente para dibujar lejos→cerca
      const itemsOrdenados = [...itemsRef.current].sort((a, b) => b.z - a.z);
      for (const it of itemsOrdenados) {
        if (it.recogido) continue;
        if (it.z > Z_MAX || it.z < -6) continue;
        const laneX = it.lane + (it.offsetLateral ?? 0);
        const p = proyectar(laneX, it.z, ancho, horizonY, playerY);
        const tam = 54 * p.scale;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `${Math.max(10, tam)}px system-ui, -apple-system, "Segoe UI Emoji", "Apple Color Emoji"`;
        if (it.tipo === "casa") {
          // casa más grande
          ctx.font = `${Math.max(14, tam * 1.3)}px system-ui, "Segoe UI Emoji"`;
          ctx.fillText("🏠", p.x, p.y - tam * 0.3);
          if (!it.entregada && p.scale > 0.35) {
            const chipW = tam * 1.1;
            const chipH = tam * 0.3;
            ctx.fillStyle = "#8b1a1a";
            ctx.fillRect(p.x - chipW / 2, p.y - tam * 1.1, chipW, chipH);
            ctx.strokeStyle = "#d4af37";
            ctx.lineWidth = 1;
            ctx.strokeRect(p.x - chipW / 2, p.y - tam * 1.1, chipW, chipH);
            ctx.fillStyle = "#fff8e5";
            ctx.font = `bold ${Math.max(8, tam * 0.22)}px system-ui, sans-serif`;
            ctx.fillText("REGALO", p.x, p.y - tam * 1.1 + chipH / 2);
          }
        } else {
          ctx.fillText(EMOJIS[it.tipo], p.x, p.y);
        }
      }

      // TRINEO + PERSONAJE (fijo abajo centro, se mueve con laneSuave)
      const playerLaneX = laneSuaveRef.current;
      const pPlayer = proyectar(playerLaneX, 0, ancho, horizonY, playerY);
      const playerW = Math.min(ancho * 0.42, 160);
      const playerH = playerW * 1.0;
      const bob = Math.sin(ahora / 180) * 3;
      const playerYActual = pPlayer.y + bob - (saltando ? 50 : 0);
      dibujarTrineo(
        ctx,
        pPlayer.x,
        playerYActual,
        playerW,
        playerH,
        personajeImgRef.current,
        ahora,
        ahora < invulnerableHastaRef.current
      );

      // Feedback flotante sobre el trineo
      if (feedbackRef.current && ahora < feedbackRef.current.hasta) {
        const restante = (feedbackRef.current.hasta - ahora) / 900;
        ctx.globalAlpha = Math.min(1, restante);
        ctx.fillStyle = feedbackRef.current.color;
        ctx.font = `bold 20px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.strokeStyle = "rgba(0,0,0,0.6)";
        ctx.lineWidth = 3;
        const fy = pPlayer.y - playerH * 0.9 - (1 - restante) * 30;
        ctx.strokeText(feedbackRef.current.texto, pPlayer.x, fy);
        ctx.fillText(feedbackRef.current.texto, pPlayer.x, fy);
        ctx.globalAlpha = 1;
      }

      // Texto "¡TURBO NAVIDEÑO!" 2 segundos
      if (turboActivo && ahora < turboMostradoHastaRef.current) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        const tw = ancho * 0.6;
        const th = 36;
        ctx.fillRect(ancho / 2 - tw / 2, horizonY - 18, tw, th);
        ctx.fillStyle = "#ffdd4d";
        ctx.font = `bold 18px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("¡TURBO NAVIDEÑO!", ancho / 2, horizonY);
      }

      // Flash al recibir daño
      if (ahora < invulnerableHastaRef.current) {
        const restante = (invulnerableHastaRef.current - ahora) / 900;
        ctx.fillStyle = `rgba(255, 60, 60, ${0.35 * restante})`;
        ctx.fillRect(0, 0, ancho, alto);
      }

      ctx.restore();

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      if (timerRef.current != null) clearInterval(timerRef.current);
      rafRef.current = null;
      timerRef.current = null;
    };
  }, [estado, duracionSeg, terminar]);

  // Controles
  const cambiarCarril = (dir: -1 | 1) => {
    const nuevo = Math.max(-1, Math.min(1, laneRef.current + dir));
    laneRef.current = nuevo as -1 | 0 | 1;
  };
  const saltar = () => {
    saltandoHastaRef.current = performance.now() + SALTO_DURACION;
  };
  const activarTurbo = () => {
    if (turboMedidaRef.current < TURBO_MAX * 0.4) return;
    const ahora = performance.now();
    turboHastaRef.current = ahora + TURBO_DURACION;
    turboMostradoHastaRef.current = ahora + 1800;
    turboMedidaRef.current = 0;
    setTurbo(0);
  };
  const entregar = () => {
    if (inventarioRef.current <= 0) {
      feedbackRef.current = { texto: "Sin regalos en el trineo", hasta: performance.now() + 700, color: "#c62828" };
      return;
    }
    for (const it of itemsRef.current) {
      if (it.tipo !== "casa" || it.entregada) continue;
      if (it.z > 12 || it.z < -2) continue;
      if (Math.abs(it.lane - laneRef.current) > 1) continue;
      it.entregada = true;
      entregasRef.current++;
      puntosRef.current += 75;
      inventarioRef.current -= 1;
      setEntregas(entregasRef.current);
      setPuntos(puntosRef.current);
      setInventario(inventarioRef.current);
      feedbackRef.current = { texto: "ENTREGA +75", hasta: performance.now() + 900, color: "#ffdd4d" };
      return;
    }
    feedbackRef.current = { texto: "No hay casa cerca", hasta: performance.now() + 500, color: "#888" };
  };

  // Touch
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, t: performance.now() };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (estado !== "jugando" || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    const dt = performance.now() - touchStartRef.current.t;
    touchStartRef.current = null;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (absX < 22 && absY < 22 && dt < 400) {
      tapCountRef.current++;
      if (tapCountRef.current === 1) {
        tapTimerRef.current = window.setTimeout(() => {
          entregar();
          tapCountRef.current = 0;
          tapTimerRef.current = null;
        }, 230);
      } else if (tapCountRef.current >= 2) {
        if (tapTimerRef.current) {
          clearTimeout(tapTimerRef.current);
          tapTimerRef.current = null;
        }
        activarTurbo();
        tapCountRef.current = 0;
      }
      return;
    }
    if (absX > absY) {
      cambiarCarril(dx > 0 ? 1 : -1);
    } else if (dy < -30) {
      saltar();
    }
  };

  // Teclado
  useEffect(() => {
    if (estado !== "jugando") return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") cambiarCarril(-1);
      else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") cambiarCarril(1);
      else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") {
        e.preventDefault();
        saltar();
      } else if (e.key === "Enter") entregar();
      else if (e.key === "Shift") activarTurbo();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [estado]);

  return (
    <div className="adv-carrera">
      {estado === "intro" && (
        <>
          <p className="adv-carrera-intro">{intro}</p>
          <ul className="adv-carrera-reglas">
            <li>🎁 Juntás regalos <strong>+10</strong> · 🎀 grandes <strong>+25</strong> · se guardan en 📦</li>
            <li>🏠 Al pasar una casa, <em>tap</em> para entregar un regalo <strong>+75</strong></li>
            <li>👹 Grinch te lastima — swipe ↑ para saltarlo</li>
            <li>❤️ Recupera vida · ⚡ Turbo (<em>doble-tap</em> o Shift)</li>
            <li>⏱️ Tenés <strong>{duracionSeg}s</strong></li>
          </ul>
          <button type="button" className="adv-carrera-boton" onClick={iniciar}>
            Empezar
          </button>
          <p className="adv-carrera-hint">
            Móvil: swipe ← → cambia carril · ↑ salta · tap entrega · doble-tap turbo
          </p>
          <p className="adv-carrera-hint">
            Desktop: A/D o ← → · W/↑/Space salta · Enter entrega · Shift turbo
          </p>
        </>
      )}

      {estado === "jugando" && (
        <>
          <div className="adv-carrera-hud">
            <div className="adv-carrera-stats">
              <span className="adv-carrera-chip">🏆 {puntos}</span>
              <span className={`adv-carrera-chip ${inventario > 0 ? "lleno" : ""}`}>📦 {inventario}</span>
              <span className="adv-carrera-chip">🏠 {entregas}</span>
              <span className="adv-carrera-chip">⏱️ {tiempo}s</span>
            </div>
            <div className="adv-carrera-barras">
              <div className="adv-carrera-barra">
                <span className="adv-carrera-barra-label">♥ vida</span>
                <div className="adv-carrera-barra-track">
                  <div
                    className={`adv-carrera-barra-fill vida ${vida <= 30 ? "baja" : ""}`}
                    style={{ width: `${Math.max(0, vida)}%` }}
                  />
                </div>
              </div>
              <div className="adv-carrera-barra">
                <span className="adv-carrera-barra-label">⚡ turbo</span>
                <div className="adv-carrera-barra-track">
                  <div
                    className="adv-carrera-barra-fill turbo"
                    style={{ width: `${turbo}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
          <div
            ref={wrapRef}
            className="adv-carrera-area"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <canvas ref={canvasRef} className="adv-carrera-canvas" />
          </div>
        </>
      )}

      {estado === "ganado" && (
        <div className="adv-carrera-final adv-carrera-final-ok">
          <p className="adv-carrera-final-titulo">¡Llegó la Navidad! 🎄</p>
          <p className="adv-carrera-final-stats">
            {puntos} puntos · {entregas} entregas · vida: {Math.max(0, vida)}
          </p>
          {mensajeExito && (
            <p className="adv-carrera-final-msg">{mensajeExito}</p>
          )}
          <button type="button" className="adv-carrera-boton" onClick={iniciar}>
            Volver a jugar
          </button>
        </div>
      )}

      {estado === "perdido" && (
        <div className="adv-carrera-final adv-carrera-final-ko">
          <p className="adv-carrera-final-titulo">El trineo no aguantó 💥</p>
          <p className="adv-carrera-final-stats">
            {puntos} puntos · {entregas} entregas
          </p>
          <p className="adv-carrera-final-msg">
            Esquivá el Grinch con un salto (swipe ↑). Dale de nuevo.
          </p>
          <button type="button" className="adv-carrera-boton" onClick={iniciar}>
            Otra vuelta
          </button>
        </div>
      )}
    </div>
  );
}

function dibujarPino(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  escala: number
) {
  const h = 90 * escala;
  const w = 40 * escala;
  // sombra
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(x, y + 2, w * 0.45, 3 * escala, 0, 0, Math.PI * 2);
  ctx.fill();
  // 3 capas de ramas
  ctx.fillStyle = "#0e3b22";
  for (let i = 0; i < 3; i++) {
    const topY = y - h + (i * h * 0.3);
    const botY = y - h * 0.6 + (i * h * 0.3);
    const wLvl = w * (0.6 + i * 0.25);
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + wLvl / 2, botY);
    ctx.lineTo(x - wLvl / 2, botY);
    ctx.closePath();
    ctx.fill();
  }
  // tronco
  ctx.fillStyle = "#5a3618";
  ctx.fillRect(x - 3 * escala, y - 6 * escala, 6 * escala, 6 * escala);
  // nieve en puntas
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath();
  ctx.arc(x, y - h + 3, 3 * escala, 0, Math.PI * 2);
  ctx.fill();
}

function dibujarTrineo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  personaje: HTMLCanvasElement | null,
  ahora: number,
  parpadeo: boolean
) {
  // Sombra
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(x, y + h * 0.5, w * 0.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const trineoY = y + h * 0.1;
  const trineoW = w * 1.0;
  const trineoH = h * 0.35;

  // Patines dorados
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - trineoW * 0.55, trineoY + trineoH * 0.9);
  ctx.quadraticCurveTo(
    x - trineoW * 0.6,
    trineoY + trineoH * 1.2,
    x - trineoW * 0.35,
    trineoY + trineoH * 1.2
  );
  ctx.lineTo(x + trineoW * 0.55, trineoY + trineoH * 1.2);
  ctx.stroke();

  // Cuerpo trineo bordó
  const grd = ctx.createLinearGradient(x, trineoY, x, trineoY + trineoH);
  grd.addColorStop(0, "#c82424");
  grd.addColorStop(1, "#7a1010");
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.moveTo(x - trineoW / 2, trineoY);
  ctx.quadraticCurveTo(
    x - trineoW * 0.65,
    trineoY + trineoH * 0.5,
    x - trineoW * 0.38,
    trineoY + trineoH
  );
  ctx.lineTo(x + trineoW * 0.38, trineoY + trineoH);
  ctx.quadraticCurveTo(
    x + trineoW * 0.65,
    trineoY + trineoH * 0.5,
    x + trineoW / 2,
    trineoY
  );
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Logo "CONTY" o decoración central
  ctx.fillStyle = "#d4af37";
  ctx.font = `bold ${h * 0.09}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("♥", x, trineoY + trineoH * 0.55);

  // Personaje encima
  if (personaje && (!parpadeo || Math.floor(ahora / 80) % 2 === 0)) {
    const ratio = personaje.width / personaje.height;
    const ph = h * 0.95;
    const pw = ratio * ph;
    ctx.drawImage(personaje, x - pw / 2, y - ph * 0.55, pw, ph);
  }

  // Polvo de nieve atrás
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  for (let i = 0; i < 4; i++) {
    const sx = x - trineoW * 0.45 + Math.random() * trineoW * 0.9;
    const sy = trineoY + trineoH + 6 + Math.random() * 10;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5 + Math.random() * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
