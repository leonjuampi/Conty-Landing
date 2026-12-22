import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  intro?: string;
  mensajeExito?: string;
};

type Estado = "intro" | "jugando" | "ganado" | "perdido";
type Dir = "abajo" | "arriba" | "izq" | "der";

const TILE = 24;
const MAPA_W = 24;
const MAPA_H = 18;
const MUNDO_W = MAPA_W * TILE; // 576
const MUNDO_H = MAPA_H * TILE; // 432
const VIEW_TW = 10;
const VIEW_TH = 8;
const VIEW_W = VIEW_TW * TILE; // 240
const VIEW_H = VIEW_TH * TILE; // 192
const VIDAS = 3;
const VEL = 62;
const TIEMPO = 100;
const TOTAL_REGALOS = 8;

type ObjTipo = "casa" | "arbolNavidad" | "pino" | "farola" | "munieco" | "banco" | "cerca";
type Objeto = { tipo: ObjTipo; tx: number; ty: number };

const OBJETOS: Objeto[] = [
  { tipo: "casa", tx: 3, ty: 2 },
  { tipo: "casa", tx: 18, ty: 2 },
  { tipo: "casa", tx: 3, ty: 14 },
  { tipo: "casa", tx: 18, ty: 14 },
  { tipo: "casa", tx: 10, ty: 2 },
  { tipo: "arbolNavidad", tx: 11, ty: 8 },
  { tipo: "pino", tx: 7, ty: 5 }, { tipo: "pino", tx: 8, ty: 11 },
  { tipo: "pino", tx: 15, ty: 5 }, { tipo: "pino", tx: 16, ty: 12 },
  { tipo: "pino", tx: 6, ty: 8 }, { tipo: "pino", tx: 17, ty: 8 },
  { tipo: "pino", tx: 13, ty: 14 }, { tipo: "pino", tx: 9, ty: 15 },
  { tipo: "pino", tx: 20, ty: 10 }, { tipo: "pino", tx: 4, ty: 10 },
  { tipo: "farola", tx: 9, ty: 6 }, { tipo: "farola", tx: 14, ty: 6 },
  { tipo: "farola", tx: 9, ty: 12 }, { tipo: "farola", tx: 14, ty: 12 },
  { tipo: "munieco", tx: 6, ty: 13 }, { tipo: "munieco", tx: 18, ty: 7 },
  { tipo: "banco", tx: 12, ty: 11 }, { tipo: "banco", tx: 11, ty: 6 },
  { tipo: "cerca", tx: 2, ty: 8 }, { tipo: "cerca", tx: 2, ty: 9 },
  { tipo: "cerca", tx: 21, ty: 8 }, { tipo: "cerca", tx: 21, ty: 9 },
];

// Footprint de colisión en tiles (w, h)
const FOOTPRINT: Record<ObjTipo, [number, number]> = {
  casa: [2, 2],
  arbolNavidad: [2, 2],
  pino: [1, 1],
  farola: [1, 1],
  munieco: [1, 1],
  banco: [1, 1],
  cerca: [1, 1],
};

// Caminos (decorativos, sin colisión)
const CAMINOS: [number, number, number, number][] = [
  [5, 7, 15, 1], [5, 13, 15, 1],
  [8, 4, 1, 11], [16, 4, 1, 11],
  [11, 4, 1, 4],
];

// Área caminable: x 2..21, y 2..15 (el resto es borde de pinos)
const REGALOS_POS: [number, number][] = [
  [3, 5],   // noroeste
  [13, 3],  // norte
  [20, 5],  // noreste
  [3, 11],  // oeste
  [20, 9],  // este
  [5, 15],  // suroeste
  [16, 15], // sureste
  [8, 8],   // centro
];

type Duende = {
  x: number; y: number;
  modo: "patrulla" | "persigue";
  eje: "x" | "y";
  dir: 1 | -1;
  min: number; max: number;
  vel: number;
  persigue: boolean;
  homeX: number; homeY: number;
};

const DUENDES_INIT: Duende[] = [
  { x: 6 * TILE, y: 7 * TILE, modo: "patrulla", eje: "x", dir: 1, min: 4 * TILE, max: 19 * TILE, vel: 38, persigue: false, homeX: 6 * TILE, homeY: 7 * TILE },
  { x: 19 * TILE, y: 13 * TILE, modo: "patrulla", eje: "x", dir: -1, min: 4 * TILE, max: 20 * TILE, vel: 34, persigue: false, homeX: 19 * TILE, homeY: 13 * TILE },
  { x: 8 * TILE, y: 5 * TILE, modo: "patrulla", eje: "y", dir: 1, min: 3 * TILE, max: 15 * TILE, vel: 30, persigue: false, homeX: 8 * TILE, homeY: 5 * TILE },
  { x: 16 * TILE, y: 14 * TILE, modo: "patrulla", eje: "y", dir: -1, min: 3 * TILE, max: 15 * TILE, vel: 32, persigue: false, homeX: 16 * TILE, homeY: 14 * TILE },
  { x: 12 * TILE, y: 12 * TILE, modo: "patrulla", eje: "x", dir: 1, min: 6 * TILE, max: 18 * TILE, vel: 28, persigue: true, homeX: 12 * TILE, homeY: 12 * TILE },
  { x: 5 * TILE, y: 10 * TILE, modo: "patrulla", eje: "y", dir: 1, min: 5 * TILE, max: 14 * TILE, vel: 26, persigue: true, homeX: 5 * TILE, homeY: 10 * TILE },
];

// Grid de colisión construido una vez
const COLISION: boolean[][] = (() => {
  const g: boolean[][] = Array.from({ length: MAPA_H }, () => Array(MAPA_W).fill(false));
  for (let x = 0; x < MAPA_W; x++) { g[0][x] = true; g[1][x] = true; g[MAPA_H - 1][x] = true; g[MAPA_H - 2][x] = true; }
  for (let y = 0; y < MAPA_H; y++) { g[y][0] = true; g[y][1] = true; g[y][MAPA_W - 1] = true; g[y][MAPA_W - 2] = true; }
  for (const o of OBJETOS) {
    const [fw, fh] = FOOTPRINT[o.tipo];
    for (let dy = 0; dy < fh; dy++) {
      for (let dx = 0; dx < fw; dx++) {
        const ty = o.ty + dy, tx = o.tx + dx;
        if (ty >= 0 && ty < MAPA_H && tx >= 0 && tx < MAPA_W) g[ty][tx] = true;
      }
    }
  }
  return g;
})();

function caminable(px: number, py: number): boolean {
  const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
  if (ty < 0 || ty >= MAPA_H || tx < 0 || tx >= MAPA_W) return false;
  return !COLISION[ty][tx];
}

function tileLibre(tx: number, ty: number): boolean {
  if (ty < 0 || ty >= MAPA_H || tx < 0 || tx >= MAPA_W) return false;
  return !COLISION[ty][tx];
}

// Si un regalo quedó sobre un tile sólido, lo corre al libre más cercano
function reubicar(tx: number, ty: number): [number, number] {
  if (tileLibre(tx, ty)) return [tx, ty];
  for (let radio = 1; radio <= 6; radio++) {
    for (let dy = -radio; dy <= radio; dy++) {
      for (let dx = -radio; dx <= radio; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radio) continue;
        if (tileLibre(tx + dx, ty + dy)) return [tx + dx, ty + dy];
      }
    }
  }
  return [12, 12];
}

export default function TutyAventuraBlock({
  intro = "El Grinch escondió los regalos por todo el pueblito y dejó a sus duendes vigilando. Hoy la protagonista sos vos — recuperá los 8 regalos antes de que se acabe el tiempo 🎁",
  mensajeExito,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [estado, setEstado] = useState<Estado>("intro");
  const [recogidos, setRecogidos] = useState(0);
  const [vidas, setVidas] = useState(VIDAS);
  const [tiempo, setTiempo] = useState(TIEMPO);

  const tutyRef = useRef({ x: 12 * TILE, y: 15 * TILE, dir: "arriba" as Dir, anim: 0 });
  const camRef = useRef({ x: 0, y: 0 });
  const regalosRef = useRef<{ x: number; y: number; taken: boolean }[]>([]);
  const duendesRef = useRef<Duende[]>([]);
  const vidasRef = useRef(VIDAS);
  const recogidosRef = useRef(0);
  const invulnHastaRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const teclasRef = useRef<Set<string>>(new Set());
  const joyRef = useRef({ activo: false, baseX: 0, baseY: 0, x: 0, y: 0 });
  const copitosRef = useRef<{ x: number; y: number; v: number; r: number }[]>([]);
  const huellasRef = useRef<{ x: number; y: number; t: number }[]>([]);
  const brujulaRef = useRef(0);

  // Canvas a resolución lógica fija; CSS lo escala con pixelated
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
  }, [estado]);

  const terminar = useCallback((gano: boolean) => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    if (timerRef.current != null) clearInterval(timerRef.current);
    rafRef.current = null;
    timerRef.current = null;
    setEstado(gano ? "ganado" : "perdido");
  }, []);

  const iniciar = useCallback(() => {
    tutyRef.current = { x: 12 * TILE, y: 15 * TILE, dir: "arriba", anim: 0 };
    camRef.current = { x: 0, y: 0 };
    regalosRef.current = REGALOS_POS.map(([tx0, ty0]) => {
      const [tx, ty] = reubicar(tx0, ty0);
      return { x: tx * TILE + 4, y: ty * TILE + 6, taken: false };
    });
    duendesRef.current = DUENDES_INIT.map((d) => ({ ...d }));
    vidasRef.current = VIDAS;
    recogidosRef.current = 0;
    invulnHastaRef.current = 0;
    teclasRef.current.clear();
    joyRef.current = { activo: false, baseX: 0, baseY: 0, x: 0, y: 0 };
    huellasRef.current = [];
    copitosRef.current = Array.from({ length: 45 }, () => ({
      x: Math.random() * VIEW_W, y: Math.random() * VIEW_H,
      v: 8 + Math.random() * 18, r: Math.random() < 0.3 ? 2 : 1,
    }));
    setRecogidos(0);
    setVidas(VIDAS);
    setTiempo(TIEMPO);
    setEstado("jugando");
  }, []);

  // Game loop
  useEffect(() => {
    if (estado !== "jugando") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    ctx.imageSmoothingEnabled = false;

    timerRef.current = window.setInterval(() => {
      setTiempo((t) => {
        if (t <= 1) {
          if (timerRef.current != null) clearInterval(timerRef.current);
          timerRef.current = null;
          queueMicrotask(() => terminar(false));
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    let ultimo = performance.now();

    const loop = (ahora: number) => {
      const dt = Math.min(50, ahora - ultimo);
      ultimo = ahora;

      // ===== INPUT =====
      let dx = 0, dy = 0;
      const teclas = teclasRef.current;
      if (teclas.has("izq")) dx -= 1;
      if (teclas.has("der")) dx += 1;
      if (teclas.has("arriba")) dy -= 1;
      if (teclas.has("abajo")) dy += 1;
      const joy = joyRef.current;
      if (joy.activo) {
        const jx = joy.x - joy.baseX, jy = joy.y - joy.baseY;
        const m = Math.hypot(jx, jy);
        if (m > 5) { dx = jx / m; dy = jy / m; }
      }
      const mg = Math.hypot(dx, dy);
      if (mg > 1) { dx /= mg; dy /= mg; }

      // ===== TUTY =====
      const tuty = tutyRef.current;
      const moviendo = dx !== 0 || dy !== 0;
      if (moviendo) {
        tuty.anim += dt * 0.011;
        if (Math.abs(dx) > Math.abs(dy)) tuty.dir = dx > 0 ? "der" : "izq";
        else tuty.dir = dy > 0 ? "abajo" : "arriba";
      }
      const paso = (VEL * dt) / 1000;
      const hbX = 3, hbY = 16, hbW = 10, hbH = 7;
      const libre = (nx: number, ny: number) => {
        const x1 = nx + hbX, y1 = ny + hbY;
        const x2 = x1 + hbW - 1, y2 = y1 + hbH - 1;
        return caminable(x1, y1) && caminable(x2, y1) && caminable(x1, y2) && caminable(x2, y2);
      };
      const nx = tuty.x + dx * paso;
      if (libre(nx, tuty.y)) tuty.x = nx;
      const ny = tuty.y + dy * paso;
      if (libre(tuty.x, ny)) tuty.y = ny;

      // huellas
      if (moviendo && (!huellasRef.current.length ||
          Math.hypot(tuty.x - huellasRef.current[huellasRef.current.length - 1].x,
                     tuty.y - huellasRef.current[huellasRef.current.length - 1].y) > 9)) {
        huellasRef.current.push({ x: tuty.x, y: tuty.y, t: ahora });
        if (huellasRef.current.length > 26) huellasRef.current.shift();
      }

      // ===== CÁMARA =====
      const cam = camRef.current;
      const objetivoX = Math.max(0, Math.min(MUNDO_W - VIEW_W, tuty.x + 8 - VIEW_W / 2));
      const objetivoY = Math.max(0, Math.min(MUNDO_H - VIEW_H, tuty.y + 12 - VIEW_H / 2));
      cam.x += (objetivoX - cam.x) * Math.min(1, dt / 110);
      cam.y += (objetivoY - cam.y) * Math.min(1, dt / 110);

      // ===== REGALOS =====
      for (const r of regalosRef.current) {
        if (r.taken) continue;
        if (Math.abs(r.x + 8 - (tuty.x + 8)) < 15 && Math.abs(r.y + 8 - (tuty.y + 16)) < 15) {
          r.taken = true;
          recogidosRef.current++;
          setRecogidos(recogidosRef.current);
          if (recogidosRef.current >= TOTAL_REGALOS) { terminar(true); return; }
        }
      }

      // ===== DUENDES =====
      for (const d of duendesRef.current) {
        const distT = Math.hypot(d.x - tuty.x, d.y - tuty.y);
        if (d.persigue && distT < 105) {
          d.modo = "persigue";
          const ang = Math.atan2(tuty.y - d.y, tuty.x - d.x);
          const pasoD = (d.vel * 0.92 * dt) / 1000;
          const ndx = d.x + Math.cos(ang) * pasoD;
          const ndy = d.y + Math.sin(ang) * pasoD;
          if (caminable(ndx + 8, d.y + 20)) d.x = ndx;
          if (caminable(d.x + 8, ndy + 20)) d.y = ndy;
        } else {
          if (d.modo === "persigue") {
            // volver al carril
            const volX = d.homeX - d.x, volY = d.homeY - d.y;
            const dist = Math.hypot(volX, volY);
            if (dist < 4) { d.modo = "patrulla"; d.x = d.homeX; d.y = d.homeY; }
            else {
              const pasoD = (d.vel * dt) / 1000;
              d.x += (volX / dist) * pasoD;
              d.y += (volY / dist) * pasoD;
            }
          } else {
            const av = (d.vel * dt) / 1000 * d.dir;
            if (d.eje === "x") {
              d.x += av;
              if (d.x <= d.min || d.x >= d.max) d.dir = (d.dir * -1) as 1 | -1;
            } else {
              d.y += av;
              if (d.y <= d.min || d.y >= d.max) d.dir = (d.dir * -1) as 1 | -1;
            }
            d.homeX = d.x; d.homeY = d.y;
          }
        }
        if (ahora > invulnHastaRef.current &&
            Math.abs(d.x + 8 - (tuty.x + 8)) < 13 && Math.abs(d.y + 12 - (tuty.y + 12)) < 16) {
          vidasRef.current--;
          setVidas(vidasRef.current);
          invulnHastaRef.current = ahora + 1500;
          tuty.x = 12 * TILE; tuty.y = 15 * TILE;
          huellasRef.current = [];
          if (vidasRef.current <= 0) { terminar(false); return; }
        }
      }

      // ===== COPOS =====
      for (const c of copitosRef.current) {
        c.y += (c.v * dt) / 1000;
        c.x += Math.sin(ahora / 800 + c.v) * 0.06;
        if (c.y > VIEW_H) { c.y = -2; c.x = Math.random() * VIEW_W; }
      }
      brujulaRef.current = ahora;

      // ===== RENDER =====
      const cx = Math.round(cam.x), cy = Math.round(cam.y);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#cfe0ee";
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.save();
      ctx.translate(-cx, -cy);

      // suelo
      const t0x = Math.floor(cx / TILE), t0y = Math.floor(cy / TILE);
      for (let ty = t0y; ty <= t0y + VIEW_TH + 1; ty++) {
        for (let tx = t0x; tx <= t0x + VIEW_TW + 1; tx++) {
          if (ty < 0 || ty >= MAPA_H || tx < 0 || tx >= MAPA_W) continue;
          dibujarNieve(ctx, tx * TILE, ty * TILE, tx, ty);
        }
      }
      // caminos
      for (const [rx, ry, rw, rh] of CAMINOS) dibujarCamino(ctx, rx, ry, rw, rh);

      // huellas
      for (const h of huellasRef.current) {
        const edad = (ahora - h.t) / 7000;
        if (edad > 1) continue;
        ctx.fillStyle = `rgba(150,172,195,${0.4 * (1 - edad)})`;
        ctx.fillRect(Math.round(h.x + 4), Math.round(h.y + 20), 2, 2);
        ctx.fillRect(Math.round(h.x + 9), Math.round(h.y + 22), 2, 2);
      }

      // halos de luz (farolas y casas) sobre la nieve
      for (const o of OBJETOS) {
        if (o.tipo === "farola") halo(ctx, o.tx * TILE + 12, o.ty * TILE + 30, 26, "rgba(255,214,120,0.22)");
        if (o.tipo === "casa") halo(ctx, o.tx * TILE + 24, o.ty * TILE + 44, 30, "rgba(255,206,110,0.17)");
        if (o.tipo === "arbolNavidad") halo(ctx, o.tx * TILE + 24, o.ty * TILE + 46, 34, "rgba(170,230,255,0.18)");
      }

      // regalos
      for (const r of regalosRef.current) {
        if (r.taken) continue;
        const fl = Math.sin(ahora / 320 + r.x) * 1.5;
        dibujarRegalo(ctx, Math.round(r.x), Math.round(r.y + fl), ahora);
      }

      // objetos + entidades ordenados por Y de base
      type Dib = { base: number; draw: () => void };
      const lista: Dib[] = [];
      for (const o of OBJETOS) {
        const [, fh] = FOOTPRINT[o.tipo];
        const baseY = (o.ty + fh) * TILE;
        const ox = o.tx * TILE, oy = o.ty * TILE;
        lista.push({
          base: baseY,
          draw: () => {
            if (o.tipo === "casa") dibujarCasa(ctx, ox, oy, ahora);
            else if (o.tipo === "arbolNavidad") dibujarArbolNavidad(ctx, ox, oy, ahora);
            else if (o.tipo === "pino") dibujarPino(ctx, ox, oy, ahora);
            else if (o.tipo === "farola") dibujarFarola(ctx, ox, oy);
            else if (o.tipo === "munieco") dibujarMunieco(ctx, ox, oy);
            else if (o.tipo === "banco") dibujarBanco(ctx, ox, oy);
            else dibujarCerca(ctx, ox, oy);
          },
        });
      }
      for (const d of duendesRef.current) {
        lista.push({
          base: d.y + 24,
          draw: () => dibujarDuende(ctx, Math.round(d.x), Math.round(d.y), ahora, d.modo === "persigue"),
        });
      }
      const parpadea = ahora < invulnHastaRef.current && Math.floor(ahora / 85) % 2 === 0;
      lista.push({
        base: tuty.y + 24,
        draw: () => {
          if (!parpadea) dibujarTuty(ctx, Math.round(tuty.x), Math.round(tuty.y), tuty.dir, Math.floor(tuty.anim) % 4, moviendo);
        },
      });
      lista.sort((a, b) => a.base - b.base);
      for (const d of lista) d.draw();

      ctx.restore();

      // ===== OVERLAY (espacio de pantalla) =====
      // flechita indicadora al regalo más cercano fuera de vista
      const pendientes = regalosRef.current.filter((r) => !r.taken);
      if (pendientes.length) {
        let mejor = pendientes[0], md = Infinity;
        for (const r of pendientes) {
          const d2 = Math.hypot(r.x - tuty.x, r.y - tuty.y);
          if (d2 < md) { md = d2; mejor = r; }
        }
        const sx = mejor.x - cx, sy = mejor.y - cy;
        if (sx < 4 || sx > VIEW_W - 4 || sy < 4 || sy > VIEW_H - 4) {
          const ang = Math.atan2(mejor.y - (tuty.y + 12), mejor.x - (tuty.x + 8));
          const px0 = VIEW_W / 2 + Math.cos(ang) * (VIEW_W / 2 - 16);
          const py0 = VIEW_H / 2 + Math.sin(ang) * (VIEW_H / 2 - 16);
          const pulso = 0.55 + 0.35 * Math.sin(ahora / 220);
          ctx.fillStyle = `rgba(255,213,79,${pulso})`;
          ctx.beginPath();
          ctx.moveTo(px0 + Math.cos(ang) * 7, py0 + Math.sin(ang) * 7);
          ctx.lineTo(px0 + Math.cos(ang + 2.5) * 6, py0 + Math.sin(ang + 2.5) * 6);
          ctx.lineTo(px0 + Math.cos(ang - 2.5) * 6, py0 + Math.sin(ang - 2.5) * 6);
          ctx.closePath();
          ctx.fill();
        }
      }

      // copos en primer plano
      for (const c of copitosRef.current) {
        ctx.fillStyle = c.r > 1 ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.7)";
        ctx.fillRect(Math.round(c.x), Math.round(c.y), c.r, c.r);
      }

      // viñeta nocturna
      const vg = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.3, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.85);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(8,18,38,0.42)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      // joystick
      if (joy.activo) {
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        ctx.beginPath(); ctx.arc(joy.baseX, joy.baseY, 20, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = 1; ctx.stroke();
        const jx = joy.x - joy.baseX, jy = joy.y - joy.baseY;
        const m = Math.hypot(jx, jy), lim = Math.min(m, 15), a = Math.atan2(jy, jx);
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.arc(joy.baseX + Math.cos(a) * lim, joy.baseY + Math.sin(a) * lim, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      if (timerRef.current != null) clearInterval(timerRef.current);
      rafRef.current = null; timerRef.current = null;
    };
  }, [estado, terminar]);

  // Teclado
  useEffect(() => {
    if (estado !== "jugando") return;
    const map: Record<string, string> = {
      ArrowLeft: "izq", a: "izq", A: "izq",
      ArrowRight: "der", d: "der", D: "der",
      ArrowUp: "arriba", w: "arriba", W: "arriba",
      ArrowDown: "abajo", s: "abajo", S: "abajo",
    };
    const down = (e: KeyboardEvent) => { const k = map[e.key]; if (k) { e.preventDefault(); teclasRef.current.add(k); } };
    const up = (e: KeyboardEvent) => { const k = map[e.key]; if (k) teclasRef.current.delete(k); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [estado]);

  const aVista = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * VIEW_W, y: ((clientY - r.top) / r.height) * VIEW_H };
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (estado !== "jugando") return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    const p = aVista(e.clientX, e.clientY);
    joyRef.current = { activo: true, baseX: p.x, baseY: p.y, x: p.x, y: p.y };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!joyRef.current.activo) return;
    const p = aVista(e.clientX, e.clientY);
    joyRef.current.x = p.x; joyRef.current.y = p.y;
  };
  const onPointerUp = () => { joyRef.current.activo = false; };

  return (
    <div className="adv-tuty">
      {estado === "intro" && (
        <>
          <p className="adv-tuty-intro">{intro}</p>
          <ul className="adv-tuty-reglas">
            <li>🎁 Juntá los <strong>8 regalos</strong> del pueblito</li>
            <li>👺 Hay <strong>6 duendes</strong> — dos te persiguen si te acercás</li>
            <li>❤️ {VIDAS} vidas · ⏱️ {TIEMPO} segundos</li>
            <li>🧭 La flechita dorada apunta al regalo más cercano</li>
          </ul>
          <button type="button" className="adv-tuty-boton" onClick={iniciar}>Empezar</button>
          <p className="adv-tuty-hint">
            Móvil: tocá y arrastrá en cualquier lado · Desktop: flechas o WASD
          </p>
        </>
      )}

      {estado === "jugando" && (
        <>
          <div className="adv-tuty-hud">
            <span className="adv-tuty-chip">🎁 {recogidos}/{TOTAL_REGALOS}</span>
            <span className="adv-tuty-chip vidas">
              {"❤️".repeat(Math.max(0, vidas))}
              <span className="adv-tuty-vacio">{"🖤".repeat(VIDAS - Math.max(0, vidas))}</span>
            </span>
            <span className={`adv-tuty-chip ${tiempo <= 20 ? "urgente" : ""}`}>⏱️ {tiempo}s</span>
          </div>
          <div ref={wrapRef} className="adv-tuty-area"
            onPointerDown={onPointerDown} onPointerMove={onPointerMove}
            onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
            <canvas ref={canvasRef} className="adv-tuty-canvas" />
          </div>
        </>
      )}

      {estado === "ganado" && (
        <div className="adv-tuty-final adv-tuty-final-ok">
          <p className="adv-tuty-final-titulo">¡Los recuperaste todos! 🎁</p>
          <p className="adv-tuty-final-stats">8/8 regalos · {vidas} vidas · {TIEMPO - tiempo}s</p>
          {mensajeExito && <p className="adv-tuty-final-msg">{mensajeExito}</p>}
          <button type="button" className="adv-tuty-boton" onClick={iniciar}>Jugar de nuevo</button>
        </div>
      )}

      {estado === "perdido" && (
        <div className="adv-tuty-final adv-tuty-final-ko">
          <p className="adv-tuty-final-titulo">
            {vidas <= 0 ? "Los duendes te ganaron 👺" : "Se acabó el tiempo ⏱️"}
          </p>
          <p className="adv-tuty-final-stats">Juntaste {recogidos} de {TOTAL_REGALOS} regalos</p>
          <p className="adv-tuty-final-msg">
            Mirá el recorrido de los duendes antes de cruzar, y seguí la flechita dorada. Dale otra.
          </p>
          <button type="button" className="adv-tuty-boton" onClick={iniciar}>Otra vuelta</button>
        </div>
      )}
    </div>
  );
}

/* ================= SPRITES ================= */

function px(ctx: CanvasRenderingContext2D, c: string, x: number, y: number, w = 1, h = 1) {
  ctx.fillStyle = c; ctx.fillRect(x, y, w, h);
}
function halo(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
}

function dibujarNieve(ctx: CanvasRenderingContext2D, x: number, y: number, tx: number, ty: number) {
  px(ctx, "#e6f0f8", x, y, TILE, TILE);
  const h = (tx * 31 + ty * 17) % 11;
  if (h === 0) { px(ctx, "#d6e3ef", x + 5, y + 7, 4, 2); px(ctx, "#d6e3ef", x + 15, y + 16, 3, 2); }
  else if (h === 3) { px(ctx, "#d6e3ef", x + 11, y + 4, 3, 2); }
  else if (h === 6) { px(ctx, "#f3f9ff", x + 6, y + 13, 5, 2); }
  else if (h === 8) { px(ctx, "#d6e3ef", x + 17, y + 8, 3, 3); }
  if ((tx + ty) % 2 === 0) px(ctx, "rgba(255,255,255,0.35)", x, y, TILE, 1);
}

function dibujarCamino(ctx: CanvasRenderingContext2D, tx: number, ty: number, tw: number, th: number) {
  const x = tx * TILE, y = ty * TILE, w = tw * TILE, h = th * TILE;
  px(ctx, "#cdbe9b", x, y, w, h);
  px(ctx, "#bfae88", x, y, w, 2);
  px(ctx, "#d8cbab", x, y + h - 2, w, 2);
  for (let i = 0; i < w; i += 7) {
    if ((i / 7 + tx + ty) % 3 === 0) px(ctx, "#b8a77f", x + i, y + 6 + ((i * 3) % 10), 2, 2);
  }
}

function dibujarTuty(ctx: CanvasRenderingContext2D, x: number, y: number, dir: Dir, frame: number, moviendo: boolean) {
  const PELO = "#2a1711", PELO2 = "#432619", PIEL = "#f3cda8", PIEL2 = "#dfb088";
  const NEG = "#16161c", NEG2 = "#26262f", REM = "#e4e8ed", RAY = "#4d545d";
  const JEAN = "#20336b", JEAN2 = "#182650", BOTA = "#2b2119";
  const paso = moviendo ? frame : 0;
  const lift = paso === 1 ? 1 : paso === 3 ? -1 : 0;

  px(ctx, "rgba(24,42,70,0.2)", x + 2, y + 22, 12, 2);

  // pelo trasero largo
  px(ctx, PELO, x + 1, y + 2, 14, 13);

  if (dir === "arriba") {
    px(ctx, PELO, x + 2, y + 1, 12, 13);
    px(ctx, PELO2, x + 3, y + 2, 10, 3);
    px(ctx, PELO2, x + 5, y + 8, 2, 5);
    px(ctx, PELO2, x + 10, y + 7, 2, 6);
  } else {
    px(ctx, PIEL, x + 3, y + 4, 10, 9);
    px(ctx, PIEL2, x + 3, y + 11, 10, 2);
    px(ctx, PELO, x + 2, y + 1, 12, 4);
    px(ctx, PELO2, x + 3, y + 2, 10, 2);
    px(ctx, PELO, x + 2, y + 4, 2, 9);
    px(ctx, PELO, x + 12, y + 4, 2, 9);

    if (dir === "abajo") {
      px(ctx, NEG, x + 3, y + 7, 4, 3); px(ctx, NEG, x + 9, y + 7, 4, 3);
      px(ctx, NEG, x + 7, y + 8, 2, 1);
      px(ctx, "#fdfdfd", x + 4, y + 8, 2, 2); px(ctx, "#fdfdfd", x + 10, y + 8, 2, 2);
      px(ctx, "#241208", x + 5, y + 8, 1, 2); px(ctx, "#241208", x + 10, y + 8, 1, 2);
      px(ctx, PIEL2, x + 7, y + 10, 2, 1);
      px(ctx, "#b8514f", x + 6, y + 11, 4, 1);
      px(ctx, "#e59a9a", x + 3, y + 10, 2, 1); px(ctx, "#e59a9a", x + 11, y + 10, 2, 1);
    } else if (dir === "izq") {
      px(ctx, PELO, x + 8, y + 4, 6, 9);
      px(ctx, NEG, x + 3, y + 7, 4, 3);
      px(ctx, "#fdfdfd", x + 4, y + 8, 2, 2);
      px(ctx, "#241208", x + 4, y + 8, 1, 2);
      px(ctx, "#b8514f", x + 3, y + 11, 3, 1);
    } else {
      px(ctx, PELO, x + 2, y + 4, 6, 9);
      px(ctx, NEG, x + 9, y + 7, 4, 3);
      px(ctx, "#fdfdfd", x + 10, y + 8, 2, 2);
      px(ctx, "#241208", x + 11, y + 8, 1, 2);
      px(ctx, "#b8514f", x + 10, y + 11, 3, 1);
    }
  }

  // torso: campera negra abierta
  px(ctx, NEG, x + 1, y + 13, 14, 7);
  px(ctx, NEG2, x + 1, y + 13, 14, 1);
  px(ctx, REM, x + 5, y + 13, 6, 7);
  px(ctx, RAY, x + 5, y + 14, 6, 1);
  px(ctx, RAY, x + 5, y + 16, 6, 1);
  px(ctx, RAY, x + 5, y + 18, 6, 1);
  px(ctx, "#cfd6de", x + 7, y + 13, 2, 1);
  px(ctx, "#d9c66a", x + 7, y + 14, 1, 1);
  px(ctx, NEG2, x + 4, y + 13, 1, 7);
  px(ctx, NEG2, x + 11, y + 13, 1, 7);

  // brazos
  px(ctx, NEG, x + 0, y + 13, 2, 5 + lift);
  px(ctx, NEG, x + 14, y + 13, 2, 5 - lift);
  px(ctx, PIEL, x + 0, y + 18 + lift, 2, 2);
  px(ctx, PIEL, x + 14, y + 18 - lift, 2, 2);

  // piernas
  if (paso === 1) {
    px(ctx, JEAN, x + 3, y + 20, 4, 3); px(ctx, JEAN2, x + 9, y + 20, 4, 2);
    px(ctx, BOTA, x + 3, y + 23, 4, 1); px(ctx, BOTA, x + 9, y + 22, 4, 2);
  } else if (paso === 3) {
    px(ctx, JEAN2, x + 3, y + 20, 4, 2); px(ctx, JEAN, x + 9, y + 20, 4, 3);
    px(ctx, BOTA, x + 3, y + 22, 4, 2); px(ctx, BOTA, x + 9, y + 23, 4, 1);
  } else {
    px(ctx, JEAN, x + 3, y + 20, 4, 3); px(ctx, JEAN, x + 9, y + 20, 4, 3);
    px(ctx, BOTA, x + 3, y + 23, 4, 1); px(ctx, BOTA, x + 9, y + 23, 4, 1);
  }
}

function dibujarDuende(ctx: CanvasRenderingContext2D, x: number, y: number, ahora: number, alerta: boolean) {
  const V = "#5faa4c", V2 = "#3a7a2c", V3 = "#2a5c1f", ROJO = "#c62828", BL = "#f7f7f7";
  const b = Math.sin(ahora / 200 + x) > 0 ? 0 : 1;

  px(ctx, "rgba(24,42,70,0.2)", x + 2, y + 22, 12, 2);

  // gorro
  px(ctx, ROJO, x + 4, y + 0, 8, 4);
  px(ctx, "#a31f1f", x + 4, y + 0, 8, 1);
  px(ctx, ROJO, x + 3, y + 3, 10, 2);
  px(ctx, BL, x + 2, y + 5, 12, 2);
  px(ctx, BL, x + 11, y + 0, 3, 2);

  // orejas
  px(ctx, V, x + 0, y + 8, 3, 3); px(ctx, V2, x + 0, y + 9, 2, 1);
  px(ctx, V, x + 13, y + 8, 3, 3); px(ctx, V2, x + 14, y + 9, 2, 1);

  // cara
  px(ctx, V, x + 3, y + 7, 10, 7);
  px(ctx, V2, x + 3, y + 13, 10, 1);
  px(ctx, alerta ? "#fff0a0" : "#fdfdfd", x + 4, y + 9, 3, 3);
  px(ctx, alerta ? "#fff0a0" : "#fdfdfd", x + 9, y + 9, 3, 3);
  px(ctx, "#1a1a1a", x + 6, y + 10, 1, 2);
  px(ctx, "#1a1a1a", x + 9, y + 10, 1, 2);
  px(ctx, V3, x + 4, y + 8, 3, 1); px(ctx, V3, x + 9, y + 8, 3, 1);
  px(ctx, "#2a1a1a", x + 6, y + 12, 4, 1);
  px(ctx, "#fdfdfd", x + 7, y + 12, 1, 1);

  // cuerpo
  px(ctx, V2, x + 2, y + 14, 12, 5);
  px(ctx, V3, x + 2, y + 14, 12, 1);
  px(ctx, "#2a2118", x + 2, y + 17, 12, 2);
  px(ctx, "#d4af37", x + 7, y + 17, 3, 2);
  px(ctx, V, x + 0, y + 14, 2, 4); px(ctx, V, x + 14, y + 14, 2, 4);

  // piernas
  if (b === 0) { px(ctx, V3, x + 4, y + 19, 3, 4); px(ctx, V3, x + 9, y + 19, 3, 3); }
  else { px(ctx, V3, x + 4, y + 19, 3, 3); px(ctx, V3, x + 9, y + 19, 3, 4); }
  px(ctx, "#2a2118", x + 3, y + 22, 4, 2); px(ctx, "#2a2118", x + 9, y + 22, 4, 2);

  if (alerta) {
    const p = 0.5 + 0.5 * Math.sin(ahora / 130);
    px(ctx, `rgba(255,70,70,${p})`, x + 6, y - 6, 2, 4);
    px(ctx, `rgba(255,70,70,${p})`, x + 6, y - 1, 2, 1);
  }
}

function dibujarRegalo(ctx: CanvasRenderingContext2D, x: number, y: number, ahora: number) {
  const cols = [["#c62828", "#e05252"], ["#2e7d32", "#52a856"], ["#1565c0", "#4a90d9"], ["#8e24aa", "#b254cc"]];
  const [c1, c2] = cols[(Math.abs(x) * 7 + Math.abs(y) * 3) % cols.length];
  const brillo = 0.18 + 0.12 * Math.sin(ahora / 330 + x);
  halo(ctx, x + 8, y + 14, 14, `rgba(255,220,120,${brillo})`);
  px(ctx, "rgba(24,42,70,0.18)", x + 2, y + 15, 12, 2);
  px(ctx, c1, x + 2, y + 6, 12, 9);
  px(ctx, c2, x + 2, y + 6, 12, 2);
  px(ctx, "#ffd54f", x + 6, y + 6, 3, 9);
  px(ctx, c1, x + 1, y + 4, 14, 3);
  px(ctx, c2, x + 1, y + 4, 14, 1);
  px(ctx, "#ffd54f", x + 6, y + 4, 3, 3);
  px(ctx, "#ffd54f", x + 3, y + 1, 3, 3);
  px(ctx, "#ffd54f", x + 9, y + 1, 3, 3);
  px(ctx, "#ffe9a8", x + 6, y + 1, 3, 3);
  px(ctx, "rgba(255,255,255,0.4)", x + 3, y + 7, 2, 1);
}

function dibujarPino(ctx: CanvasRenderingContext2D, x: number, y: number, ahora: number) {
  const V1 = "#1a5f33", V2 = "#0f4323", V3 = "#2b7a45", NIE = "#f0f7fd";
  px(ctx, "rgba(24,42,70,0.22)", x + 5, y + 22, 14, 3);
  px(ctx, "#4e3119", x + 10, y + 18, 4, 6);
  px(ctx, "#3a2412", x + 10, y + 18, 1, 6);
  // 3 niveles
  px(ctx, V2, x + 3, y + 13, 18, 7); px(ctx, V1, x + 5, y + 13, 14, 5); px(ctx, V3, x + 7, y + 13, 10, 2);
  px(ctx, V2, x + 5, y + 7, 14, 7); px(ctx, V1, x + 7, y + 7, 10, 5); px(ctx, V3, x + 9, y + 7, 6, 2);
  px(ctx, V2, x + 8, y + 1, 8, 7); px(ctx, V1, x + 9, y + 2, 6, 5); px(ctx, V3, x + 11, y + 3, 2, 2);
  // nieve
  px(ctx, NIE, x + 10, y + 1, 4, 1); px(ctx, NIE, x + 8, y + 2, 2, 1);
  px(ctx, NIE, x + 5, y + 7, 4, 1); px(ctx, NIE, x + 15, y + 8, 4, 1);
  px(ctx, NIE, x + 3, y + 13, 5, 1); px(ctx, NIE, x + 16, y + 14, 5, 1);
  // lucecitas parpadeantes
  const t = Math.floor(ahora / 420);
  const luces: [number, number, string][] = [
    [7, 10, "#ffd54f"], [14, 9, "#e53935"], [6, 16, "#4fc3f7"],
    [16, 17, "#ffd54f"], [11, 15, "#e53935"], [12, 6, "#4fc3f7"],
  ];
  luces.forEach(([lx, ly, c], i) => {
    if ((t + i) % 3 !== 0) { px(ctx, c, x + lx, y + ly, 2, 2); px(ctx, "rgba(255,255,255,0.6)", x + lx, y + ly, 1, 1); }
  });
}

function dibujarArbolNavidad(ctx: CanvasRenderingContext2D, x: number, y: number, ahora: number) {
  const V1 = "#176b38", V2 = "#0d4524", V3 = "#2d8a4e", NIE = "#f0f7fd";
  px(ctx, "rgba(24,42,70,0.25)", x + 8, y + 42, 32, 4);
  px(ctx, "#5c3a1e", x + 20, y + 38, 8, 8);
  // 4 niveles
  px(ctx, V2, x + 4, y + 28, 40, 11); px(ctx, V1, x + 7, y + 28, 34, 8); px(ctx, V3, x + 12, y + 28, 24, 3);
  px(ctx, V2, x + 8, y + 19, 32, 10); px(ctx, V1, x + 11, y + 19, 26, 7); px(ctx, V3, x + 15, y + 19, 18, 3);
  px(ctx, V2, x + 12, y + 10, 24, 10); px(ctx, V1, x + 15, y + 10, 18, 7); px(ctx, V3, x + 18, y + 10, 12, 3);
  px(ctx, V2, x + 17, y + 3, 14, 8); px(ctx, V1, x + 19, y + 4, 10, 6);
  // estrella
  const bs = 0.6 + 0.4 * Math.sin(ahora / 300);
  px(ctx, `rgba(255,220,90,${bs})`, x + 21, y - 4, 6, 6);
  px(ctx, "#ffd54f", x + 23, y - 6, 2, 10);
  px(ctx, "#ffd54f", x + 19, y - 2, 10, 2);
  px(ctx, "#fff3c4", x + 23, y - 3, 2, 3);
  // nieve
  px(ctx, NIE, x + 4, y + 28, 8, 1); px(ctx, NIE, x + 36, y + 29, 8, 1);
  px(ctx, NIE, x + 8, y + 19, 7, 1); px(ctx, NIE, x + 33, y + 20, 7, 1);
  px(ctx, NIE, x + 12, y + 10, 6, 1); px(ctx, NIE, x + 30, y + 11, 6, 1);
  // bolas
  const t = Math.floor(ahora / 380);
  const bolas: [number, number, string][] = [
    [14, 32, "#e53935"], [26, 34, "#ffd54f"], [34, 31, "#4fc3f7"],
    [18, 23, "#ffd54f"], [29, 24, "#e53935"], [21, 14, "#4fc3f7"],
    [27, 15, "#ffd54f"], [10, 35, "#8e24aa"], [38, 35, "#e53935"],
  ];
  bolas.forEach(([bx, by, c], i) => {
    px(ctx, c, x + bx, y + by, 3, 3);
    if ((t + i) % 2 === 0) px(ctx, "rgba(255,255,255,0.75)", x + bx, y + by, 1, 1);
  });
  // regalitos en la base
  px(ctx, "#c62828", x + 6, y + 40, 7, 6); px(ctx, "#ffd54f", x + 9, y + 40, 1, 6);
  px(ctx, "#1565c0", x + 36, y + 41, 7, 5); px(ctx, "#ffd54f", x + 39, y + 41, 1, 5);
}

function dibujarCasa(ctx: CanvasRenderingContext2D, x: number, y: number, ahora: number) {
  const PARED = "#c47a3c", PARED2 = "#a3612c", TECHO = "#8e2424", TECHO2 = "#6e1a1a", NIE = "#f0f7fd";
  const VENT = "#ffd978", MADERA = "#5c3317";

  px(ctx, "rgba(24,42,70,0.22)", x + 2, y + 44, 44, 3);
  // humo
  for (let i = 0; i < 4; i++) {
    const ph = ((ahora / 22 + i * 26) % 100) / 100;
    const hy = y - 2 - ph * 24;
    const hx = x + 34 + Math.sin(ph * 5 + i) * 4;
    px(ctx, `rgba(225,235,245,${0.4 * (1 - ph)})`, hx, hy, 2 + Math.floor(ph * 3), 2 + Math.floor(ph * 2));
  }
  // chimenea
  px(ctx, PARED2, x + 32, y + 2, 7, 10);
  px(ctx, NIE, x + 31, y + 1, 9, 2);
  // pared
  px(ctx, PARED, x + 4, y + 20, 40, 26);
  px(ctx, PARED2, x + 4, y + 20, 40, 2);
  for (let i = 0; i < 26; i += 5) px(ctx, "rgba(0,0,0,0.07)", x + 4, y + 22 + i, 40, 1);
  // techo
  px(ctx, TECHO2, x + 0, y + 14, 48, 7);
  px(ctx, TECHO, x + 2, y + 14, 44, 5);
  px(ctx, TECHO2, x + 5, y + 8, 38, 7);
  px(ctx, TECHO, x + 7, y + 8, 34, 5);
  px(ctx, TECHO2, x + 12, y + 3, 24, 6);
  px(ctx, TECHO, x + 14, y + 4, 20, 4);
  px(ctx, NIE, x + 0, y + 14, 48, 2);
  px(ctx, NIE, x + 5, y + 8, 38, 2);
  px(ctx, NIE, x + 12, y + 3, 24, 2);
  // guirnalda bajo el techo
  const t = Math.floor(ahora / 400);
  for (let i = 0; i < 9; i++) {
    const c = ["#e53935", "#ffd54f", "#4fc3f7"][i % 3];
    if ((t + i) % 4 !== 0) px(ctx, c, x + 5 + i * 5, y + 21 + (i % 2), 2, 2);
  }
  // puerta con corona
  px(ctx, MADERA, x + 19, y + 31, 11, 15);
  px(ctx, "#43240f", x + 19, y + 31, 11, 1);
  px(ctx, "#d4af37", x + 27, y + 38, 2, 2);
  px(ctx, "#1a5f33", x + 22, y + 33, 5, 5);
  px(ctx, MADERA, x + 23, y + 34, 3, 3);
  px(ctx, "#e53935", x + 24, y + 33, 2, 1);
  // ventanas
  const vent = (vx: number, vy: number) => {
    px(ctx, MADERA, vx - 1, vy - 1, 11, 11);
    px(ctx, VENT, vx, vy, 9, 9);
    px(ctx, "#ffeaa8", vx, vy, 9, 3);
    px(ctx, MADERA, vx + 4, vy, 1, 9);
    px(ctx, MADERA, vx, vy + 4, 9, 1);
    px(ctx, NIE, vx - 1, vy + 9, 11, 2);
  };
  vent(x + 7, y + 28);
  vent(x + 32, y + 28);
  // nieve acumulada en la base
  px(ctx, NIE, x + 2, y + 44, 44, 2);
}

function dibujarFarola(ctx: CanvasRenderingContext2D, x: number, y: number) {
  px(ctx, "rgba(24,42,70,0.2)", x + 8, y + 30, 8, 2);
  px(ctx, "#3a3f47", x + 10, y + 10, 4, 21);
  px(ctx, "#2a2e34", x + 10, y + 10, 1, 21);
  px(ctx, "#4a505a", x + 7, y + 29, 10, 3);
  // lámpara
  px(ctx, "#3a3f47", x + 6, y + 4, 12, 3);
  px(ctx, "#ffd978", x + 7, y + 7, 10, 5);
  px(ctx, "#fff3c4", x + 9, y + 8, 6, 3);
  px(ctx, "#3a3f47", x + 8, y + 12, 8, 2);
  px(ctx, "#f0f7fd", x + 6, y + 3, 12, 2);
  // guirnalda colgando
  px(ctx, "#1a5f33", x + 4, y + 14, 16, 1);
  px(ctx, "#e53935", x + 6, y + 15, 2, 2);
  px(ctx, "#ffd54f", x + 12, y + 15, 2, 2);
  px(ctx, "#4fc3f7", x + 17, y + 15, 2, 2);
}

function dibujarMunieco(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const BL = "#fafdff", BL2 = "#dde9f3";
  px(ctx, "rgba(24,42,70,0.2)", x + 3, y + 22, 16, 3);
  px(ctx, BL, x + 3, y + 14, 16, 10); px(ctx, BL2, x + 3, y + 21, 16, 2);
  px(ctx, BL, x + 5, y + 7, 12, 9); px(ctx, BL2, x + 5, y + 14, 12, 1);
  px(ctx, BL, x + 7, y + 1, 8, 8);
  // sombrero
  px(ctx, "#1f1f26", x + 5, y + 0, 12, 2);
  px(ctx, "#1f1f26", x + 7, y - 4, 8, 4);
  px(ctx, "#c62828", x + 7, y - 1, 8, 1);
  // cara
  px(ctx, "#1a1a1a", x + 9, y + 3, 1, 1); px(ctx, "#1a1a1a", x + 12, y + 3, 1, 1);
  px(ctx, "#e8761f", x + 10, y + 5, 4, 2);
  px(ctx, "#1a1a1a", x + 9, y + 7, 1, 1); px(ctx, "#1a1a1a", x + 11, y + 7, 1, 1); px(ctx, "#1a1a1a", x + 13, y + 7, 1, 1);
  // bufanda
  px(ctx, "#c62828", x + 5, y + 9, 12, 2);
  px(ctx, "#a31f1f", x + 14, y + 11, 3, 6);
  // botones
  px(ctx, "#2a2118", x + 10, y + 11, 2, 2); px(ctx, "#2a2118", x + 10, y + 17, 2, 2);
  // brazos de rama
  px(ctx, "#5c3317", x + 0, y + 10, 5, 1); px(ctx, "#5c3317", x + 0, y + 8, 2, 2);
  px(ctx, "#5c3317", x + 17, y + 11, 5, 1); px(ctx, "#5c3317", x + 20, y + 9, 2, 2);
}

function dibujarBanco(ctx: CanvasRenderingContext2D, x: number, y: number) {
  px(ctx, "rgba(24,42,70,0.18)", x + 2, y + 20, 20, 2);
  px(ctx, "#6b4423", x + 2, y + 12, 20, 3);
  px(ctx, "#8a5a2f", x + 2, y + 12, 20, 1);
  px(ctx, "#6b4423", x + 2, y + 6, 20, 3);
  px(ctx, "#8a5a2f", x + 2, y + 6, 20, 1);
  px(ctx, "#4a2f18", x + 3, y + 15, 3, 6);
  px(ctx, "#4a2f18", x + 18, y + 15, 3, 6);
  px(ctx, "#f0f7fd", x + 2, y + 11, 20, 1);
  px(ctx, "#f0f7fd", x + 2, y + 5, 20, 1);
}

function dibujarCerca(ctx: CanvasRenderingContext2D, x: number, y: number) {
  px(ctx, "rgba(24,42,70,0.15)", x + 1, y + 20, 22, 2);
  for (const bx of [2, 9, 16]) {
    px(ctx, "#8a6134", x + bx, y + 6, 4, 15);
    px(ctx, "#6b4a26", x + bx, y + 6, 1, 15);
    px(ctx, "#a67a45", x + bx, y + 5, 4, 1);
    px(ctx, "#f0f7fd", x + bx, y + 4, 4, 1);
  }
  px(ctx, "#7a5530", x + 1, y + 10, 22, 3);
  px(ctx, "#7a5530", x + 1, y + 16, 22, 3);
  px(ctx, "#f0f7fd", x + 1, y + 9, 22, 1);
}
