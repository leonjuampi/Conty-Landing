type Foto = { src: string; alt?: string; caption?: string };

export default function GaleriaBlock({ fotos }: { fotos: Foto[] }) {
  return (
    <div className="adv-galeria">
      <div className="adv-galeria-track">
        {fotos.map((f, i) => (
          <div key={i} className="adv-galeria-item">
            <figure className="adv-polaroid" style={{ transform: `rotate(${((i % 2) === 0 ? -1 : 1) * 2}deg)` }}>
              <img src={f.src} alt={f.alt ?? f.caption ?? `Foto ${i + 1}`} loading="lazy" />
              {f.caption && <figcaption className="adv-polaroid-caption">{f.caption}</figcaption>}
            </figure>
          </div>
        ))}
      </div>
    </div>
  );
}
