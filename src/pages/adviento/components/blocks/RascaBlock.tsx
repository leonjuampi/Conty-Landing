import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  mensaje?: string;
  children?: ReactNode;
  hint?: string;
  color?: string;
};

export default function RascaBlock({
  mensaje,
  children,
  hint = "Rascá con el dedo o el mouse para descubrir tu sorpresa",
  color = "#8b1a1a",
}: Props) {
  const modoSlot = Boolean(children);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [revelado, setRevelado] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let anchoActual = 0;
    let altoActual = 0;

    const pintarCapa = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      ctx.globalCompositeOperation = "source-over";

      const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "#5a0e0e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, rect.width, rect.height);

      ctx.fillStyle = "rgba(255, 248, 231, 0.8)";
      ctx.font = "italic 18px 'Dancing Script', cursive";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✨ Rascá acá ✨", rect.width / 2, rect.height / 2);

      for (let i = 0; i < 8; i++) {
        ctx.font = "14px serif";
        ctx.fillText(
          "❄",
          (rect.width / 8) * i + 20,
          rect.height / 2 + 30 + Math.sin(i) * 10
        );
      }

      ctx.globalCompositeOperation = "destination-out";
      anchoActual = rect.width;
      altoActual = rect.height;
    };

    pintarCapa();

    const ro = new ResizeObserver(() => {
      const rect = parent.getBoundingClientRect();
      if (Math.abs(rect.width - anchoActual) < 1 && Math.abs(rect.height - altoActual) < 1) return;
      pintarCapa();
    });
    ro.observe(parent);

    let drawing = false;

    const puntoCanvas = (e: PointerEvent): { x: number; y: number } => {
      const r = canvas.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
      };
    };

    const rascar = (x: number, y: number) => {
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();
    };

    const chequearRevelado = () => {
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let transparentes = 0;
      const pixels = img.data.length / 4;
      for (let i = 3; i < img.data.length; i += 4) {
        if (img.data[i] === 0) transparentes++;
      }
      if (transparentes / pixels > 0.55) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setRevelado(true);
      }
    };

    let ultimoCheck = 0;

    const onDown = (e: PointerEvent) => {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      const p = puntoCanvas(e);
      rascar(p.x, p.y);
    };

    const onMove = (e: PointerEvent) => {
      if (!drawing) return;
      const p = puntoCanvas(e);
      rascar(p.x, p.y);
      const now = Date.now();
      if (now - ultimoCheck > 400) {
        ultimoCheck = now;
        chequearRevelado();
      }
    };

    const onUp = () => {
      if (!drawing) return;
      drawing = false;
      chequearRevelado();
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [resetKey, color]);

  return (
    <div className={`adv-rasca ${modoSlot ? "adv-rasca-slot" : ""}`}>
      <div className="adv-rasca-contenedor">
        {modoSlot ? (
          <div className="adv-rasca-slot-body">{children}</div>
        ) : (
          <div className="adv-rasca-contenido">{mensaje}</div>
        )}
        {!revelado && <canvas ref={canvasRef} className="adv-rasca-canvas" />}
      </div>
      <p className="adv-rasca-hint">{revelado ? "¡Ahí está! ✨" : hint}</p>
      {revelado && (
        <button
          type="button"
          className="adv-rasca-reset"
          onClick={() => {
            setRevelado(false);
            setResetKey((k) => k + 1);
          }}
        >
          Volver a tapar
        </button>
      )}
    </div>
  );
}
