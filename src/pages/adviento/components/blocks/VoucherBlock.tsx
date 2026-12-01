type Props = {
  titulo: string;
  descripcion: string;
  icono?: string;
  codigo?: string;
};

export default function VoucherBlock({ titulo, descripcion, icono, codigo }: Props) {
  return (
    <div className="adv-voucher">
      <div className="adv-voucher-header">
        <span className="adv-voucher-icono" aria-hidden>
          {icono ?? "🎟️"}
        </span>
        <h3 className="adv-voucher-titulo">{titulo}</h3>
      </div>
      <p className="adv-voucher-desc">{descripcion}</p>
      {codigo && <p className="adv-voucher-codigo">Código · {codigo}</p>}
    </div>
  );
}
