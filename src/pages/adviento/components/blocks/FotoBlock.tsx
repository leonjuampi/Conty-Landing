type Props = {
  src: string;
  alt?: string;
  caption?: string;
};

export default function FotoBlock({ src, alt, caption }: Props) {
  return (
    <div className="adv-foto">
      <figure className="adv-polaroid">
        <img src={src} alt={alt ?? caption ?? "Foto"} loading="lazy" />
        {caption && <figcaption className="adv-polaroid-caption">{caption}</figcaption>}
      </figure>
    </div>
  );
}
