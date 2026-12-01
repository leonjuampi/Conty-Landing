export type DayBlock =
  | {
      type: "nota";
      title?: string;
      body: string;
      signature?: string;
    }
  | {
      type: "foto";
      src: string;
      alt?: string;
      caption?: string;
    }
  | {
      type: "galeria";
      fotos: { src: string; alt?: string; caption?: string }[];
    }
  | {
      type: "video";
      src?: string;
      youtubeId?: string;
      poster?: string;
      caption?: string;
    }
  | {
      type: "audio";
      src: string;
      title?: string;
      description?: string;
    }
  | {
      type: "cancion";
      spotifyId?: string;
      youtubeId?: string;
      nota?: string;
    }
  | {
      type: "voucher";
      titulo: string;
      descripcion: string;
      icono?: string;
      codigo?: string;
    }
  | {
      type: "rasca";
      mensaje: string;
      hint?: string;
      color?: string;
    }
  | {
      type: "placeholder";
      mensaje?: string;
    };

export type Day = {
  numero: number;
  titulo?: string;
  blocks: DayBlock[];
};

const dia1: Day = {
  numero: 1,
  titulo: "Bienvenida, Tuty",
  blocks: [
    {
      type: "nota",
      title: "Tuty, mi amor",
      body: `Hoy es 1 de diciembre, y este es el primer día de algo que vengo pensando hace un tiempo para vos.

Como ya sabés, me gusta inventarte cosas. La carta, los juegos, las sorpresas. Esta vez quise hacerte un calendario de adviento — pero uno nuestro, hecho a mano, pensado para vos desde el primer pixel hasta el último.

Cada día, desde hoy hasta el 25 de diciembre, vas a poder abrir una puertita nueva. Adentro vas a encontrarte con cosas distintas: cartitas y notas mías, fotos nuestras con marcos lindos, videos, audios que te voy a ir grabando, canciones que me hacen pensar en vos, vales canjeables (vas a entender cuando los veas), y algunos juegos que preparé solo para vos.

Las reglas son simples: cada día se abre uno nuevo, podés volver a los días anteriores siempre que quieras, y los que vienen más adelante los vas a tener que esperar ✨

Hice esto porque me gusta sorprenderte, y porque a veces en lo cotidiano se nos pasan cosas que quiero decirte sin apuro. Este calendario es una forma de regalarte un pedacito de nosotros cada día hasta Navidad.

Te amo, Tuty.

Nos vemos mañana.`,
      signature: "— Juampi",
    },
  ],
};

export const DIAS: Day[] = [
  dia1,
  ...Array.from({ length: 24 }, (_, i) => ({
    numero: i + 2,
    blocks: [{ type: "placeholder" as const }],
  })),
];

export function obtenerDia(numero: number): Day | undefined {
  return DIAS.find((d) => d.numero === numero);
}
