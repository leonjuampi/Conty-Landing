type Props = {
  title?: string;
  body: string;
  signature?: string;
};

export default function NotaBlock({ title, body, signature }: Props) {
  return (
    <div className="adv-nota">
      {title && <h3 className="adv-nota-title">{title}</h3>}
      <p className="adv-nota-body">{body}</p>
      {signature && <p className="adv-nota-signature">{signature}</p>}
    </div>
  );
}
