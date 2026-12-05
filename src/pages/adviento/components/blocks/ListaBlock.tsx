type Item = {
  titulo?: string;
  body: string;
  icono?: string;
};

type Props = {
  titulo?: string;
  subtitulo?: string;
  items: Item[];
  firma?: string;
};

export default function ListaBlock({ titulo, subtitulo, items, firma }: Props) {
  return (
    <div className="adv-lista">
      {titulo && (
        <header className="adv-lista-header">
          <h3 className="adv-lista-titulo">{titulo}</h3>
          {subtitulo && <p className="adv-lista-subtitulo">{subtitulo}</p>}
        </header>
      )}

      <ol className="adv-lista-items">
        {items.map((it, i) => (
          <li
            key={i}
            className="adv-lista-item"
            style={{ animationDelay: `${0.15 + i * 0.12}s` }}
          >
            <span className="adv-lista-numero">{i + 1}</span>
            {it.icono && (
              <span className="adv-lista-icono" aria-hidden>
                {it.icono}
              </span>
            )}
            <div className="adv-lista-texto">
              {it.titulo && <p className="adv-lista-item-titulo">{it.titulo}</p>}
              <p className="adv-lista-item-body">{it.body}</p>
            </div>
          </li>
        ))}
      </ol>

      {firma && <p className="adv-lista-firma">{firma}</p>}
    </div>
  );
}
