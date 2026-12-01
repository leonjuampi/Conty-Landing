import { useState } from "react";

type Estado = "disponible" | "abierto" | "bloqueado";

type Props = {
  numero: number;
  estado: Estado;
  variant: "bordo" | "verde" | "dorado";
  onAbrir: (numero: number) => void;
  onBloqueado?: () => void;
};

export default function Door({ numero, estado, variant, onAbrir, onBloqueado }: Props) {
  const [sacudir, setSacudir] = useState(false);

  const handleClick = () => {
    if (estado === "bloqueado") {
      setSacudir(true);
      onBloqueado?.();
      setTimeout(() => setSacudir(false), 600);
      return;
    }
    onAbrir(numero);
  };

  const esEspecial = numero === 25;
  const classNames = [
    "adv-door",
    estado === "abierto" ? "abierto" : "",
    estado === "bloqueado" ? "bloqueado" : "",
    esEspecial ? "especial" : "",
    sacudir ? "sacudir" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const label =
    estado === "bloqueado"
      ? `Día ${numero}, aún bloqueado`
      : estado === "abierto"
      ? `Día ${numero}, ya abierto`
      : `Abrir día ${numero}`;

  return (
    <button
      type="button"
      className={classNames}
      onClick={handleClick}
      aria-label={label}
    >
      <span className={`adv-door-face variant-${variant}`}>
        <span className="adv-door-number">{numero}</span>
        <span className="adv-door-nieve" aria-hidden />
      </span>
      <span className="adv-door-lazo" aria-hidden />
    </button>
  );
}
