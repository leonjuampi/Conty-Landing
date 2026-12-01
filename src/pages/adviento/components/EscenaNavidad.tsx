export default function EscenaNavidad() {
  return (
    <>
      <svg
        className="adv-escena-luna"
        viewBox="0 0 120 120"
        aria-hidden
        width="120"
        height="120"
      >
        <defs>
          <radialGradient id="adv-luna-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff8d0" stopOpacity="1" />
            <stop offset="55%" stopColor="#fff2a0" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#fff2a0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="55" fill="url(#adv-luna-glow)" />
        <circle cx="60" cy="60" r="28" fill="#fdf6c8" />
        <circle cx="52" cy="54" r="4" fill="#e8dcb0" opacity="0.6" />
        <circle cx="66" cy="60" r="3" fill="#e8dcb0" opacity="0.6" />
        <circle cx="58" cy="68" r="2.5" fill="#e8dcb0" opacity="0.6" />
      </svg>

      <svg
        className="adv-escena-estrellas"
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        aria-hidden
      >
        {Array.from({ length: 30 }, (_, i) => {
          const seed = (i + 1) * 17;
          const rnd = (n: number) => (Math.sin(seed * n) + 1) / 2;
          return (
            <circle
              key={i}
              cx={rnd(1.3) * 400}
              cy={rnd(2.7) * 120}
              r={0.5 + rnd(3.1) * 1.2}
              fill="#fff8d0"
              opacity={0.3 + rnd(4.3) * 0.5}
            />
          );
        })}
      </svg>

      <svg
        className="adv-escena-pino adv-escena-pino-left"
        viewBox="0 0 100 300"
        aria-hidden
      >
        <defs>
          <linearGradient id="adv-pino-grad-l" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a5e3a" />
            <stop offset="100%" stopColor="#0a3d27" />
          </linearGradient>
        </defs>
        <polygon points="50,20 20,100 80,100" fill="url(#adv-pino-grad-l)" />
        <polygon points="50,70 15,160 85,160" fill="url(#adv-pino-grad-l)" />
        <polygon points="50,130 10,230 90,230" fill="url(#adv-pino-grad-l)" />
        <rect x="42" y="225" width="16" height="25" fill="#3a2a10" />
        <circle cx="30" cy="110" r="3" fill="#ff4a4a" />
        <circle cx="60" cy="175" r="3" fill="#ffd34a" />
        <circle cx="70" cy="90" r="3" fill="#4affa8" />
        <circle cx="25" cy="190" r="3" fill="#4aa8ff" />
        <circle cx="55" cy="140" r="3" fill="#ff7ad4" />
        <circle cx="45" cy="215" r="3" fill="#ffd34a" />
        <polygon
          points="50,8 52,16 60,18 52,20 50,28 48,20 40,18 48,16"
          fill="#f0d878"
        />
      </svg>

      <svg
        className="adv-escena-pino adv-escena-pino-right"
        viewBox="0 0 100 300"
        aria-hidden
      >
        <defs>
          <linearGradient id="adv-pino-grad-r" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a5e3a" />
            <stop offset="100%" stopColor="#0a3d27" />
          </linearGradient>
        </defs>
        <polygon points="50,30 25,110 75,110" fill="url(#adv-pino-grad-r)" />
        <polygon points="50,80 20,170 80,170" fill="url(#adv-pino-grad-r)" />
        <polygon points="50,140 15,240 85,240" fill="url(#adv-pino-grad-r)" />
        <rect x="42" y="235" width="16" height="25" fill="#3a2a10" />
        <circle cx="35" cy="120" r="3" fill="#ffd34a" />
        <circle cx="55" cy="185" r="3" fill="#ff4a4a" />
        <circle cx="65" cy="100" r="3" fill="#4aa8ff" />
        <circle cx="30" cy="200" r="3" fill="#4affa8" />
        <circle cx="60" cy="150" r="3" fill="#ff7ad4" />
      </svg>

      <svg
        className="adv-escena-montanas"
        viewBox="0 0 1200 240"
        preserveAspectRatio="none"
        aria-hidden
      >
        <defs>
          <linearGradient id="adv-mon-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b3a5a" />
            <stop offset="100%" stopColor="#0a1428" />
          </linearGradient>
          <linearGradient id="adv-nieve-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fafcff" />
            <stop offset="100%" stopColor="#c8d4e4" />
          </linearGradient>
        </defs>
        <path d="M0,240 L0,180 L120,100 L220,160 L340,80 L480,170 L620,70 L760,160 L900,90 L1040,170 L1200,110 L1200,240 Z" fill="url(#adv-mon-grad)" />
        <path d="M120,100 L140,114 L160,100 L180,120 L200,106 L220,160 L120,100 Z" fill="url(#adv-nieve-grad)" opacity="0.9" />
        <path d="M340,80 L365,100 L390,80 L415,110 L440,90 L480,170 L340,80 Z" fill="url(#adv-nieve-grad)" opacity="0.9" />
        <path d="M620,70 L640,86 L660,72 L690,100 L720,80 L760,160 L620,70 Z" fill="url(#adv-nieve-grad)" opacity="0.9" />
        <path d="M900,90 L930,110 L960,88 L990,114 L1020,96 L1040,170 L900,90 Z" fill="url(#adv-nieve-grad)" opacity="0.9" />
      </svg>

      <div className="adv-escena-muneco" aria-hidden>
        <div className="adv-muneco-cabeza">
          <span className="adv-muneco-ojo adv-muneco-ojo-l" />
          <span className="adv-muneco-ojo adv-muneco-ojo-r" />
          <span className="adv-muneco-nariz" />
          <span className="adv-muneco-boca" />
          <span className="adv-muneco-gorro" />
        </div>
        <div className="adv-muneco-cuerpo">
          <span className="adv-muneco-boton" />
          <span className="adv-muneco-boton" />
          <span className="adv-muneco-boton" />
        </div>
        <div className="adv-muneco-bufanda" />
      </div>
    </>
  );
}
