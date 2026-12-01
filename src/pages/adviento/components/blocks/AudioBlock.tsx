type Props = {
  src: string;
  title?: string;
  description?: string;
};

export default function AudioBlock({ src, title, description }: Props) {
  return (
    <div className="adv-audio">
      <span className="adv-audio-icono" aria-hidden>
        🎙️
      </span>
      {title && <p className="adv-audio-title">{title}</p>}
      {description && <p className="adv-audio-desc">{description}</p>}
      <audio src={src} controls preload="metadata" />
    </div>
  );
}
