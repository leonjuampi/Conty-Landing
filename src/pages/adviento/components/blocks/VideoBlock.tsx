type Props = {
  src?: string;
  youtubeId?: string;
  poster?: string;
  caption?: string;
};

export default function VideoBlock({ src, youtubeId, poster, caption }: Props) {
  return (
    <div className="adv-video">
      {youtubeId ? (
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
          title={caption ?? "Video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : src ? (
        <video src={src} controls preload="metadata" poster={poster} playsInline />
      ) : null}
      {caption && <p className="adv-video-caption">{caption}</p>}
    </div>
  );
}
