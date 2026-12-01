type Props = {
  spotifyId?: string;
  youtubeId?: string;
  nota?: string;
};

export default function CancionBlock({ spotifyId, youtubeId, nota }: Props) {
  return (
    <div className="adv-cancion">
      {nota && <p className="adv-cancion-nota">{nota}</p>}
      {spotifyId && (
        <iframe
          src={`https://open.spotify.com/embed/track/${spotifyId}?utm_source=generator&theme=0`}
          width="100%"
          height="152"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          title="Spotify"
        />
      )}
      {youtubeId && (
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
          width="100%"
          height="152"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
          loading="lazy"
          title="YouTube"
        />
      )}
    </div>
  );
}
