export default function Lights({ count = 24 }: { count?: number }) {
  return (
    <div className="adv-lights" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`adv-light c${(i % 5) + 1}`} />
      ))}
    </div>
  );
}
