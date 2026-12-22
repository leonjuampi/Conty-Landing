import { useEffect } from "react";
import type { Day } from "../content/dias";
import NotaBlock from "./blocks/NotaBlock";
import FotoBlock from "./blocks/FotoBlock";
import GaleriaBlock from "./blocks/GaleriaBlock";
import VideoBlock from "./blocks/VideoBlock";
import AudioBlock from "./blocks/AudioBlock";
import CancionBlock from "./blocks/CancionBlock";
import VoucherBlock from "./blocks/VoucherBlock";
import RascaBlock from "./blocks/RascaBlock";
import BuscaBlock from "./blocks/BuscaBlock";
import ListaBlock from "./blocks/ListaBlock";
import RuletaBlock from "./blocks/RuletaBlock";
import CartasBlock from "./blocks/CartasBlock";
import AtrapaBlock from "./blocks/AtrapaBlock";
import CarreraBlock from "./blocks/CarreraBlock";
import TutyAventuraBlock from "./blocks/TutyAventuraBlock";

type Props = {
  dia: Day;
  onCerrar: () => void;
};

export default function DayModal({ dia, onCerrar }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    document.addEventListener("keydown", handler);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = prevOverflow;
    };
  }, [onCerrar]);

  return (
    <div className="adv-modal-backdrop" onClick={onCerrar} role="presentation">
      <div
        className="adv-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Día ${dia.numero}`}
      >
        <button
          type="button"
          className="adv-modal-close"
          onClick={onCerrar}
          aria-label="Cerrar"
        >
          ✕
        </button>
        <p className="adv-modal-day">Día</p>
        <p className="adv-modal-dayNumber">{dia.numero}</p>

        {dia.blocks.map((block, i) => {
          switch (block.type) {
            case "nota":
              return (
                <NotaBlock
                  key={i}
                  title={block.title}
                  body={block.body}
                  signature={block.signature}
                />
              );
            case "foto":
              return (
                <FotoBlock
                  key={i}
                  src={block.src}
                  alt={block.alt}
                  caption={block.caption}
                />
              );
            case "galeria":
              return <GaleriaBlock key={i} fotos={block.fotos} />;
            case "video":
              return (
                <VideoBlock
                  key={i}
                  src={block.src}
                  youtubeId={block.youtubeId}
                  poster={block.poster}
                  caption={block.caption}
                />
              );
            case "audio":
              return (
                <AudioBlock
                  key={i}
                  src={block.src}
                  title={block.title}
                  description={block.description}
                />
              );
            case "cancion":
              return (
                <CancionBlock
                  key={i}
                  spotifyId={block.spotifyId}
                  youtubeId={block.youtubeId}
                  nota={block.nota}
                />
              );
            case "voucher":
              return (
                <VoucherBlock
                  key={i}
                  titulo={block.titulo}
                  descripcion={block.descripcion}
                  icono={block.icono}
                  codigo={block.codigo}
                />
              );
            case "rasca":
              return (
                <RascaBlock
                  key={i}
                  mensaje={block.mensaje}
                  hint={block.hint}
                  color={block.color}
                />
              );
            case "rasca-voucher":
              return (
                <RascaBlock key={i} hint={block.hint} color={block.color}>
                  <VoucherBlock
                    titulo={block.voucher.titulo}
                    descripcion={block.voucher.descripcion}
                    icono={block.voucher.icono}
                    codigo={block.voucher.codigo}
                  />
                </RascaBlock>
              );
            case "busca":
              return (
                <BuscaBlock
                  key={i}
                  objetivo={block.objetivo}
                  cantidad={block.cantidad}
                  distractores={block.distractores}
                  intro={block.intro}
                  hint={block.hint}
                  mensajeExito={block.mensajeExito}
                />
              );
            case "busca-voucher":
              return (
                <BuscaBlock
                  key={i}
                  objetivo={block.objetivo}
                  cantidad={block.cantidad}
                  distractores={block.distractores}
                  intro={block.intro}
                  hint={block.hint}
                  mensajeExito={block.mensajeExito}
                >
                  <VoucherBlock
                    titulo={block.voucher.titulo}
                    descripcion={block.voucher.descripcion}
                    icono={block.voucher.icono}
                    codigo={block.voucher.codigo}
                  />
                </BuscaBlock>
              );
            case "lista":
              return (
                <ListaBlock
                  key={i}
                  titulo={block.titulo}
                  subtitulo={block.subtitulo}
                  items={block.items}
                  firma={block.firma}
                />
              );
            case "ruleta":
              return (
                <RuletaBlock
                  key={i}
                  intro={block.intro}
                  sectores={block.sectores}
                  forzarPremioEnIntento={block.forzarPremioEnIntento}
                />
              );
            case "cartas":
              return (
                <CartasBlock
                  key={i}
                  intro={block.intro}
                  cartas={block.cartas}
                  cantidadAElegir={block.cantidadAElegir}
                  mensajeFinal={block.mensajeFinal}
                />
              );
            case "atrapa":
              return (
                <AtrapaBlock
                  key={i}
                  intro={block.intro}
                  objetivo={block.objetivo}
                  maxCarbon={block.maxCarbon}
                  duracionSeg={block.duracionSeg}
                  mensajeExito={block.mensajeExito}
                  hint={block.hint}
                />
              );
            case "carrera":
              return (
                <CarreraBlock
                  key={i}
                  intro={block.intro}
                  personajeSrc={block.personajeSrc}
                  duracionSeg={block.duracionSeg}
                  mensajeExito={block.mensajeExito}
                />
              );
            case "tuty-aventura":
              return (
                <TutyAventuraBlock
                  key={i}
                  intro={block.intro}
                  mensajeExito={block.mensajeExito}
                />
              );
            case "placeholder":
              return (
                <div key={i} className="adv-placeholder">
                  <span className="adv-placeholder-emoji">🎁</span>
                  {block.mensaje ?? "Pronto vas a encontrar algo lindo acá."}
                </div>
              );
            default:
              return null;
          }
        })}
      </div>
    </div>
  );
}
