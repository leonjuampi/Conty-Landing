import { useMemo } from "react";

const FLAKES = ["❅", "❆", "❄", "✻", "✺", "✶"];

type Flake = {
  symbol: string;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
};

export default function Snow({ count = 40 }: { count?: number }) {
  const flakes = useMemo<Flake[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const seed = (i + 1) * 31;
      const rnd = (n: number) => ((Math.sin(seed * n) + 1) / 2);
      return {
        symbol: FLAKES[Math.floor(rnd(1.3) * FLAKES.length)],
        left: rnd(2.1) * 100,
        size: 10 + rnd(3.3) * 16,
        duration: 8 + rnd(4.7) * 10,
        delay: -rnd(5.9) * 15,
        drift: rnd(6.2) * 40 - 20,
      };
    });
  }, [count]);

  return (
    <div className="adv-snow" aria-hidden>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="adv-snowflake"
          style={{
            left: `${f.left}%`,
            fontSize: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            ["--drift" as string]: `${f.drift}px`,
          }}
        >
          {f.symbol}
        </span>
      ))}
    </div>
  );
}
