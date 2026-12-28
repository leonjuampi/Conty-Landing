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
      type: "rasca-voucher";
      hint?: string;
      color?: string;
      voucher: {
        titulo: string;
        descripcion: string;
        icono?: string;
        codigo?: string;
      };
    }
  | {
      type: "busca";
      objetivo: string;
      cantidad: number;
      distractores?: string[];
      intro?: string;
      hint?: string;
      mensajeExito?: string;
    }
  | {
      type: "busca-voucher";
      objetivo: string;
      cantidad: number;
      distractores?: string[];
      intro?: string;
      hint?: string;
      mensajeExito?: string;
      voucher: {
        titulo: string;
        descripcion: string;
        icono?: string;
        codigo?: string;
      };
    }
  | {
      type: "lista";
      titulo?: string;
      subtitulo?: string;
      items: {
        titulo?: string;
        body: string;
        icono?: string;
        foto?: { src: string; alt?: string };
      }[];
      firma?: string;
    }
  | {
      type: "ruleta";
      intro?: string;
      forzarPremioEnIntento?: number;
      sectores: (
        | { tipo: "seguir"; icono?: string }
        | {
            tipo: "premio";
            id: string;
            icono: string;
            titulo: string;
            descripcion: string;
            codigo?: string;
          }
      )[];
    }
  | {
      type: "cartas";
      intro?: string;
      cantidadAElegir?: number;
      mensajeFinal?: string;
      cartas: {
        id: string;
        icono: string;
        mensaje: string;
      }[];
    }
  | {
      type: "atrapa";
      intro?: string;
      objetivo?: number;
      maxCarbon?: number;
      duracionSeg?: number;
      mensajeExito?: string;
      hint?: string;
    }
  | {
      type: "carrera";
      intro?: string;
      personajeSrc: string;
      duracionSeg?: number;
      mensajeExito?: string;
    }
  | {
      type: "tuty-aventura";
      intro?: string;
      mensajeExito?: string;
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

const dia2: Day = {
  numero: 2,
  titulo: "Nuestra primera Navidad",
  blocks: [
    {
      type: "foto",
      src: "/adviento/assets/dia-02/primera-navidad.jpg",
      alt: "Tuty y Juampi en su primera Navidad juntos, 2014",
      caption: "Navidad 2014 · nuestra primera juntos",
    },
    {
      type: "nota",
      title: "Nuestra primera Navidad 🎄🤒",
      body: `Mirá esta foto. Mirala bien. Esa es nuestra primera Navidad juntos.

Vos: con fiebre, amígdalas inflamadas al palo, cara de "quiero que pase pronto" y espíritu navideño colgando de un hilo. Yo: tratando de entender si te traía paracetamol o te cantaba un villancico.

Era nuestra primera Navidad y vos estabas re enferma. Y aún así, ni ahí se te caía la sonrisa. Esa foto la guardo porque me acuerdo de haberte mirado y haber pensado "con esta mujer me quedo para siempre".

Spoiler de lo que viene: las próximas Navidades van a ser todavía mejores. Sin amigdalitis, sin fiebre, con sidra fría, con pan dulce, y con vos riéndote de la Tuty-paciente-terminal de esa primera foto.

Te amo, enferma y sana. En diciembre y en todos los meses.`,
      signature: "— Juampi",
    },
  ],
};

const dia3: Day = {
  numero: 3,
  titulo: "Feliz mesario, Tuty",
  blocks: [
    {
      type: "nota",
      title: "Feliz mesario, mi amor ♥",
      body: `Hoy, 3 de diciembre, cumplimos otro mesario. Uno más de los que llevamos y uno menos de los que todavía nos quedan por sumar.

Sé que este mes no viene siendo el más fácil en el trabajo. Que llegás cansada, que a veces sentís que no te reconocen lo que vos ponés, que hay cosas que te dan bronca y no está bueno. Lo veo, y me duele verte así.

Pero escuchame bien, Tuty: lo que ellos no te están dando — el reconocimiento, el cariño, los gestos, el "qué grosa sos" — yo te lo voy a dar. Hoy, mañana, el mesario que viene y el de dentro de diez años.

Vos sos una genia. Y yo estoy acá para recordártelo cada vez que haga falta.

Te amo mucho, Tuty.`,
      signature: "— Juampi",
    },
    {
      type: "rasca-voucher",
      hint: "Rascá acá para descubrir qué te traje 🎁",
      voucher: {
        titulo: "Caja navideña del Coto",
        descripcion:
          "Te ganaste una caja navideña del Coto: pan dulce, sidra, turrón, garrapiñada y los clásicos para armar nuestra mesa de Nochebuena. Pedila cuando quieras y vamos a comprarla juntos.",
        icono: "🛒",
        codigo: "MESARIO-DIC",
      },
    },
  ],
};

const dia4: Day = {
  numero: 4,
  titulo: "Encontrá a los renos",
  blocks: [
    {
      type: "busca-voucher",
      objetivo: "🦌",
      cantidad: 5,
      intro:
        "Entre los adornos del tablero se escaparon 5 renos de Santa. ¿Podés encontrarlos?",
      hint: "Tocá donde los veas",
      mensajeExito:
        "¡Los encontraste a los 5! 🦌✨ Igual que a mí: siempre te das maña para encontrarme, hasta cuando me escondo detrás del celu.",
      voucher: {
        titulo: "Tarde de peli navideña",
        descripcion:
          "Una tarde entera para los dos: la peli navideña que vos elijas, chocolate caliente, pochoclos y la manta más grande que encontremos.",
        icono: "🎬",
        codigo: "RENOS-5",
      },
    },
  ],
};

const dia5: Day = {
  numero: 5,
  titulo: "5 cosas que amo de vos",
  blocks: [
    {
      type: "lista",
      titulo: "5 cosas que amo de vos",
      subtitulo: "y mil más que no entran en una sola pantalla",
      items: [
        {
          titulo: "Tu flequillo",
          icono: "🎀",
          body: "Lo acomodás al espejo como si fuera nada, pero ese flequillo me mata hace años. Te enmarca la cara y me siguen dando ganas de tocártelo cada vez que paso por al lado.",
        },
        {
          titulo: "Las medias en pares",
          icono: "🧦",
          body: "No sé si es manía o es ingeniería, pero cada par queda perfecto, uno al lado del otro. Las veo colgadas y me río, porque son chiquititas cosas que te hacen vos, y yo las amo todas.",
        },
        {
          titulo: "Me hacés sentir en casa",
          icono: "🏠",
          body: "Aunque estemos haciendo la cola del Coto. Aunque estemos en el auto esperando que cambie el semáforo. Cuando entrás a la pieza, lo que sea que estaba pasando se mejora. No sé cómo lo hacés, pero lo hacés siempre.",
        },
        {
          titulo: "Me preguntás cómo estoy yo",
          icono: "🫶",
          body: "Podés estar pasándola tremendamente mal — por el laburo, por lo que sea — y aún así, antes de hablar de vos, me preguntás cómo estoy yo. Eso es una locura, Tuty. Es de las cosas más generosas que vi hacer a nadie.",
        },
        {
          titulo: "Tus chistes y tus reels",
          icono: "😂",
          body: "Esos chistes barderos que me contás, y los reels que me mostrás a la noche como si fueran nuevos cada vez, riéndote vos primero, casi ahogándote antes del remate. Me reiría de cualquier cosa que me cuentes vos, pero te juro que también me reiría sola de verte reír así.",
        },
      ],
      firma: "Te amo, Tuty. — Juampi",
    },
  ],
};

const dia6: Day = {
  numero: 6,
  titulo: "La ruleta de los premios",
  blocks: [
    {
      type: "ruleta",
      intro:
        "Girá la ruleta. Si cae en un premio, es tuyo. Si no, seguí participando — las veces que quieras.",
      forzarPremioEnIntento: 5,
      sectores: [
        { tipo: "seguir" },
        {
          tipo: "premio",
          id: "masaje",
          icono: "💆",
          titulo: "Un masaje",
          descripcion:
            "Canjeable por un masaje completo de 30 minutos, servido en la cama con aceite y Spotify a elección.",
          codigo: "RULETA-01",
        },
        { tipo: "seguir" },
        {
          tipo: "premio",
          id: "comida",
          icono: "🍝",
          titulo: "Tu comida favorita",
          descripcion:
            "Elegís vos qué comemos esta semana. Yo cocino o pido, lo que vos quieras.",
          codigo: "RULETA-02",
        },
        { tipo: "seguir" },
        {
          tipo: "premio",
          id: "deseo",
          icono: "✨",
          titulo: "Un deseo libre",
          descripcion:
            "Pedí algo. Cualquier cosa. Lo que sea que quieras hoy, mañana o esta semana. Yo me encargo.",
          codigo: "RULETA-03",
        },
        { tipo: "seguir" },
        { tipo: "seguir" },
      ],
    },
  ],
};

const dia7: Day = {
  numero: 7,
  titulo: "Calle Italia, 2014",
  blocks: [
    {
      type: "video",
      src: "/adviento/assets/dia-07/calle-italia-2014.mp4",
      caption: "Calle Italia · septiembre de 2014",
    },
    {
      type: "nota",
      title: "Calle Italia, 2014",
      body: `2014. Nuestro primer año de novios. Yo parado en la parada de la calle Italia, esperándote, con la misma cara de tonto que todavía pongo cada vez que te espero. No me acuerdo bien a dónde íbamos ese día — seguro a hacer algo, como siempre con nosotros — pero sí me acuerdo de haber sacado el celu y filmar.

Y sí, ya sé: nunca te gustó mucho que yo grabe videos así. Siempre te quejaste un poco por eso. Pero mirá, Tuty — hoy, más de 10 años después, agradezco cada video tonto que me puse a grabar sin que te enteraras. Porque hoy puedo abrir esto y volver ahí. Verte caminar por la calle Italia como si tuviera 18 años otra vez.

Esta puertita no tiene mucho de Navidad. Tiene mucho de nosotros.

Te amo, hoy y en 2014.`,
      signature: "— Juampi",
    },
  ],
};

const dia8: Day = {
  numero: 8,
  titulo: "Cartas de la suerte",
  blocks: [
    {
      type: "cartas",
      intro:
        "Elegí 3 de las 6 cartas. Cada una es una promesa mía para esta semana. No vale espiar — solo dejate llevar.",
      cantidadAElegir: 3,
      mensajeFinal:
        "Esas tres son para vos esta semana. Yo me encargo de que se cumplan ✨",
      cartas: [
        {
          id: "abrazos",
          icono: "🫂",
          mensaje:
            "Esta semana vas a ser abrazada mucho, pero mucho. Te lo prometo.",
        },
        {
          id: "reconocimiento",
          icono: "⭐",
          mensaje:
            "En los próximos días alguien te va a decir lo mucho que vale lo que hacés. (Spoiler: voy a ser yo.)",
        },
        {
          id: "merienda",
          icono: "🍰",
          mensaje:
            "Te espera una regia merienda esta semana. Yo pongo las masitas, vos elegís la tarde.",
        },
        {
          id: "sorpresa",
          icono: "🎁",
          mensaje:
            "En algún momento de esta semana vas a tener una sorpresa chiquita. No te la voy a adelantar.",
        },
        {
          id: "risas",
          icono: "😂",
          mensaje:
            "Vas a reírte fuerte, hasta llorar, en los próximos 7 días. Te lo garantizo.",
        },
        {
          id: "tarea",
          icono: "✨",
          mensaje:
            "Una tarea pesada de tu lista se va a resolver antes de lo que pensás. (Porque la voy a hacer yo.)",
        },
      ],
    },
  ],
};

const dia9: Day = {
  numero: 9,
  titulo: "Para vos, esta noche",
  blocks: [
    {
      type: "nota",
      title: "Para vos, esta noche",
      body: `"From now on, our troubles will be out of sight." Esa frase me la quedé para vos. Aunque sepamos que no es tan así, hay algo lindo en imaginárselo: que los líos se bajen un ratito, que haya luces, que estemos juntos.

"Through the years we all will be together" — así vamos, Tuty. Año tras año, Navidad tras Navidad.

Dale play. Pensá en nosotros.`,
      signature: "— Juampi",
    },
    {
      type: "cancion",
      youtubeId: "l3l83C-we-k",
    },
  ],
};

const dia10: Day = {
  numero: 10,
  titulo: "Nuestras Navidades",
  blocks: [
    {
      type: "galeria",
      fotos: [
        {
          src: "/adviento/assets/dia-10/navidad1.jpg",
          caption: "Navidad 2015 · nuestra segunda juntos",
          alt: "Tuty y Juampi, Navidad 2015",
        },
        {
          src: "/adviento/assets/dia-10/navidad2.jpg",
          caption: "Navidad 2017",
          alt: "Tuty y Juampi, Navidad 2017",
        },
        {
          src: "/adviento/assets/dia-10/cajacoto.jpg",
          caption: "Diciembre 2026 · la caja del Coto, canjeada",
          alt: "Tuty recibiendo la caja navideña del Coto",
        },
      ],
    },
    {
      type: "nota",
      title: "Nuestras Navidades",
      body: `Mirá estas tres.

La primera, 2015 — ya éramos nosotros, pero recién arrancábamos. La segunda, 2017 — ya sabíamos que íbamos para largo. Y la última, hace unos días. La caja del Coto que canjeaste de la raspadita del día 3 ✨

Cada diciembre fuimos distintos, pero siempre fuimos nosotros.

Te amo, Tuty. Y gracias por canjear ese voucher — fue mi parte favorita de la semana.`,
      signature: "— Juampi",
    },
  ],
};

const dia11: Day = {
  numero: 11,
  titulo: "5 lugares a los que quiero volver con vos",
  blocks: [
    {
      type: "lista",
      titulo: "5 lugares a los que quiero volver con vos",
      items: [
        {
          titulo: "Chile",
          icono: "🇨🇱",
          body: "Volvimos de ahí distintos. Habíamos pasado un momento feo justo antes, y en el camino de vuelta ya éramos otros — más juntos, más fuertes, más nosotros. Quiero volver para acordarme de que podemos con todo.",
          foto: { src: "/adviento/assets/dia-11/chile.jpg", alt: "Chile" },
        },
        {
          titulo: "Viña del Mar",
          icono: "🌊",
          body: "Nunca disfrutamos tanto una playa como esa. Las olas, el sol, vos riéndote sin apuro. Quiero volver a ese pedacito de nosotros, donde el tiempo se nos hacía largo de la mejor manera.",
          foto: {
            src: "/adviento/assets/dia-11/vina-del-mar.jpg",
            alt: "Viña del Mar",
          },
        },
        {
          titulo: "Santa Fe",
          icono: "🚗",
          body: "Nuestro primer viaje largo con el auto nuestro. Me acuerdo de las risas, de los chistes malos que nos contamos para no dormirnos. Quiero volver a hacer esos kilómetros con vos de copiloto.",
          foto: { src: "/adviento/assets/dia-11/santa-fe.jpg", alt: "Santa Fe" },
        },
        {
          titulo: "Una mesa a la tarde",
          icono: "☕",
          body: "Salir a merendar es nuestra cosa. Medialunas, café con leche, un scon de queso de más \"por las dudas\" — da igual el día o el lugar. Quiero volver a sentarnos a esa mesa, cualquier tarde, sin motivo.",
          foto: { src: "/adviento/assets/dia-11/cafe.jpg", alt: "Salir a merendar" },
        },
        {
          titulo: "La cancha del Bicho",
          icono: "⚽",
          body: "Nos une el amor por Argentinos. Esa es toda la explicación. Quiero volver a la tribuna con vos, con la bufanda al cuello, esperando que salga el gol que soñamos.",
          foto: { src: "/adviento/assets/dia-11/cancha.jpg", alt: "La cancha de Argentinos Juniors" },
        },
      ],
      firma: "Te amo, Tuty. — Juampi",
    },
  ],
};

const dia12: Day = {
  numero: 12,
  blocks: [
    {
      type: "foto",
      src: "/adviento/assets/dia-12/tuty.jpg",
      alt: "Tuty hermosa",
    },
    {
      type: "nota",
      title: "Sos hermosa",
      body:
        "Hoy no hay juego, ni voucher, ni canción. Hoy solamente quiero decirte que sos hermosa.\n\n" +
        "Sos el amor de mi vida. Sos el motivo por el que salgo a caminar todos los días. Sos la razón de todas mis sonrisas, incluso de las que me salen sin querer, cuando me acuerdo de algo que dijiste o hiciste.\n\n" +
        "Sos esa loquita que me robó el corazón hace años y que lo sigue haciendo cada día, como si fuera la primera vez.\n\n" +
        "Y te prometo una cosa: siempre, siempre, siempre voy a estar al lado tuyo. Y vos al lado mío. Pase lo que pase, estemos donde estemos, haga frío o calor, estemos bien o mal — yo acá, agarrándote la mano.",
      signature: "Te amo, hermosa mía. — Juampi",
    },
  ],
};

const dia13: Day = {
  numero: 13,
  blocks: [
    {
      type: "video",
      src: "/adviento/assets/dia-13/zapatilla.mp4",
      caption: "La zapatilla asesina · playa, 2026",
    },
    {
      type: "nota",
      title: "La zapatilla asesina",
      body:
        "Dos personas normales en la playa: sacan fotos, se meten al mar, miran el atardecer.\n\n" +
        "Nosotros: armamos una producción cinematográfica con una zapatilla gigante persiguiéndome para aplastarme. Y nos reímos como si fuera lo más gracioso del mundo. Y encima lo guardamos.\n\n" +
        "Te amo porque sos la única con la que puedo hacer este tipo de cosas sin que me miren raro. Capaz sí me mirás raro, pero igual te prendés. Eso es amor.",
      signature: "— Juampi (víctima de la zapatilla)",
    },
  ],
};

const dia14: Day = {
  numero: 14,
  blocks: [
    {
      type: "atrapa",
      intro: "El Grinch se escapó del Polo Norte y está tirando regalos por todos lados. Atrapá todos los que puedas — pero esquivá el carbón 🪨",
      objetivo: 14,
      maxCarbon: 3,
      duracionSeg: 22,
      hint: "Deslizá el dedo (o el mouse) para mover la canasta",
      mensajeExito:
        "Obvio que ganaste. Estos 14 regalos son todos tuyos — y también los próximos 11 días del calendario. Nos vemos mañana.",
    },
  ],
};

const dia20: Day = {
  numero: 20,
  blocks: [
    {
      type: "video",
      src: "/adviento/assets/dia-20/running-home.mp4",
      caption: "Running Home to You · pixel art nuestro",
    },
    {
      type: "nota",
      title: "Running home to you",
      body:
        "Esta es una de nuestras canciones. La que Barry le dedica a Iris en Flash — \"no importa cuán lejos tenga que ir, siempre voy a volver corriendo a mi casa, y mi casa sos vos\".\n\n" +
        "Me copa porque es exactamente lo que siento. Da igual el día que haya tenido, el humor con el que vuelva, el laburo que me agote — abrir la puerta y encontrarte es volver a casa.\n\n" +
        "Vos sos el lugar al que corro.",
      signature: "— Juampi",
    },
  ],
};

const dia21: Day = {
  numero: 21,
  blocks: [
    {
      type: "foto",
      src: "/adviento/assets/dia-21/lego.jpg",
      alt: "Cuadro Lego con nosotros dos y la frase \"Keep running home to you\"",
      caption: "21 de diciembre 2026 · para que se quede en casa",
    },
    {
      type: "nota",
      title: "Lo mismo, pero para colgar",
      body:
        "Ayer te lo dije en video. Hoy te lo dejo en algo que se queda.\n\n" +
        "Un cuadrito Lego, nosotros dos, la misma frase de ayer. Lo pedí a propósito para hoy — por eso aparece la fecha de la puertita escrita ahí arriba.\n\n" +
        "Es chico, cabe en cualquier pared, pero ya está lleno de significado. Elegí dónde lo queremos colgar y lo colgamos juntos.\n\n" +
        "Siempre corro a casa. Siempre vas a ser vos.",
      signature: "— Juampi",
    },
  ],
};

const dia23: Day = {
  numero: 23,
  blocks: [
    {
      type: "tuty-aventura",
      intro:
        "El Grinch escondió los regalos por todo el pueblito y dejó a sus duendes vigilando. Hoy la protagonista sos vos — recuperá los 8 regalos y volvé a casa 🎁",
      mensajeExito:
        "Obvio que los encontraste todos. Si hay alguien que puede con el Grinch y sus duendes, sos vos. Mañana es Nochebuena, Tuty.",
    },
  ],
};

const dia24: Day = {
  numero: 24,
  titulo: "Nochebuena",
  blocks: [
    {
      type: "foto",
      src: "/adviento/assets/dia-24/pile-2.jpg",
      alt: "Nosotros dos en la pileta, riéndonos",
      caption: "24 de diciembre · la pile",
    },
    {
      type: "nota",
      title: "Otra Navidad juntos",
      body:
        "Hoy estuvimos en la pileta. Nos reímos muchísimo, y encima te quemaste toda. En el momento parecía un montón. ¡Después nos dimos cuenta de que no fue para tanto!\n\n" +
        "Siempre nos pasa eso: lo que parece enorme se achica cuando lo miramos juntos.\n\n" +
        "Y acá estamos de nuevo. Otra Nochebuena, otra Navidad, nuestra familia de dos. No hay nada que me haga más feliz que eso. Nada.\n\n" +
        "Otra noche para sentarnos y contarnos lo que más queremos el uno del otro. Para soñar un poco en voz alta. Para seguir armando este futuro que estamos construyendo de a dos.\n\n" +
        "Te amo tanto, Tuty. Y te lo quiero decir completo, sin esconder nada: aunque me haya sentido mal — sí, lo digo en presente y en pasado — lo único que quería era que tuvieras las fiestas que te merecés. Que no te faltara nada. Que la pasaras como vos merecés pasarla.\n\n" +
        "Ojalá algún día pueda darte todo lo que te imagino. Mientras tanto te doy lo que tengo, que es todo, y es todos los días.\n\n" +
        "Te amo.",
      signature: "— Juampi",
    },
    {
      type: "foto",
      src: "/adviento/assets/dia-24/pile-1.jpg",
      alt: "Nosotros dos con gorritos de Papá Noel sosteniendo una pila de regalos",
      caption: "Y listos para la noche 🎅",
    },
  ],
};

const dia25: Day = {
  numero: 25,
  titulo: "Feliz Navidad",
  blocks: [
    {
      type: "nota",
      title: "La última puerta",
      body:
        "Y ahora sí. Después de 25 días — y de bastante más también, porque esto lo venía pensando desde hace rato — se termina el famoso calendario de adviento.\n\n" +
        "Te confieso algo: creo que lo disfruté yo tanto como vos. Amé hacerte cada una de estas puertas. Pensar qué te iba a gustar, imaginarme tu cara, esperar a que la abrieras. Sorprenderte. Hacerte reír. Hacerte jugar. Darte regalitos, y cosas que querés, y cosas que necesitás.\n\n" +
        "En cada una de estas veinticinco puertas puse todo: todo mi ingenio, toda mi dedicación, todo mi amor. No hay ninguna que haya hecho de apuro. Ninguna.\n\n" +
        "Y si todo esto sirvió para una sola cosa, que sea para esta: que sepas, sin ninguna duda, lo mucho que te amo.\n\n" +
        "Gracias por ser mi casa, Tuty. Por dejarme sorprenderte. Por reírte de mis inventos.\n\n" +
        "Te amo muchísimo, mi amor.\n\n" +
        "Feliz Navidad. 🎄",
      signature: "— Juampi",
    },
  ],
};

const dia22: Day = {
  numero: 22,
  blocks: [
    {
      type: "foto",
      src: "/adviento/assets/dia-22/multiverso.jpg",
      alt: "Nosotros dos en ocho universos distintos: Simpsons, Pixar, Ghibli, anime, polaroid, fútbol, 16 bits y Lego",
      caption: "El multiverso · nosotros en cualquier dimensión",
    },
    {
      type: "nota",
      title: "En cualquier universo",
      body:
        "Ayer te dejé un cuadrito Lego real. Hoy me puse a pensar en los otros universos posibles — y resulta que en todos pasa lo mismo.\n\n" +
        "Simpsons. Pixar. Ghibli. Anime. Polaroid de viaje. Cancha del Bicho. 16 bits. Lego.\n\n" +
        "Cambia el estilo, cambia la paleta, cambia el mundo. No cambia la foto — vos y yo, en todas.\n\n" +
        "Da igual el universo que nos toque. En todos voy a estar al lado tuyo — cuidándote, protegiéndote, amándote para toda la vida.",
      signature: "— Juampi",
    },
  ],
};

const dia18: Day = {
  numero: 18,
  blocks: [
    {
      type: "nota",
      title: "Día 1 del fin de semana premium",
      body:
        "Esta noche salimos — Usina del Arte, Banda Sinfónica, música navideña. Me emociona llevarte.\n\n" +
        "Para el sábado te paso el detalle acá abajo 👇\n\n" +
        "Fachera sigue siendo la consigna. Van a ser tres noches seguidas, así que planeá los outfits con tiempo (y yo me pongo las pilas también).",
      signature: "— Juampi",
    },
    {
      type: "voucher",
      titulo: "Fever · Candlelight de Navidad",
      descripcion:
        "Sábado 19 a la noche. Es un concierto de Fever — concierto íntimo a la luz de cientos de velas, con músicos tocando repertorio navideño en vivo. Sin luces fuertes, sin apuros. Solo velas, música y nosotros dos.",
      icono: "🕯️",
      codigo: "SAB-19-FEVER",
    },
  ],
};

const dia19: Day = {
  numero: 19,
  blocks: [
    {
      type: "nota",
      title: "Y llegamos al tercero",
      body:
        "Último día del fin de semana premium, y te lo guardé para el final a propósito.\n\n" +
        "Este es el premio que más ilusión me hizo cuando lo pensé. Te juro que vengo apretando los dientes para no spoilearte desde el lunes.\n\n" +
        "Abrí el vale 👇 — preparate.",
      signature: "— Juampi",
    },
    {
      type: "voucher",
      titulo: "El Cascanueces · Teatro Colón",
      descripcion:
        "Domingo 20. Vos y yo en el Colón viendo El Cascanueces — el clásico navideño por excelencia, en el teatro más lindo del mundo. Era el plan que más ganas tenía de regalarte. Ya casi.",
      icono: "🩰",
      codigo: "DOM-20-COLON",
    },
  ],
};

const dia17: Day = {
  numero: 17,
  blocks: [
    {
      type: "nota",
      title: "Jugaste un montón, campeona",
      body:
        "Me di cuenta de algo: te hice jugar bastante estos días — buscar renos, raspar raspaditas, elegir cartas, atrapar regalos, subirte al trineo conmigo — y no te di ningún premio real.\n\n" +
        "Error mío. Lo arreglo ahora, y de una.\n\n" +
        "Este fin de semana vienen tres planes navideños, uno por día. Viernes, sábado y domingo — un regalo distinto cada uno, todos de Navidad, todos míos para vos.\n\n" +
        "De lo que te toca mañana te cuento acá abajo 👇\n\n" +
        "Lo del sábado y el domingo te las revelo mañana mismo. Por ahora solo sabé esto: vas a necesitar venir muy fachera.",
      signature: "— Juampi, gerente de recompensas",
    },
    {
      type: "voucher",
      titulo: "Concierto navideño · Usina del Arte",
      descripcion:
        "Mañana viernes 18 nos vamos a escuchar a la Banda Sinfónica de la Ciudad tocar música de Navidad en la Usina del Arte. Ponete muy fachera — yo también me arreglo. Espero que te guste tanto como creo que te va a gustar.",
      icono: "🎻",
      codigo: "VIE-18-SINFO",
    },
  ],
};

const dia16: Day = {
  numero: 16,
  blocks: [
    {
      type: "carrera",
      intro:
        "Esta noche nos tocó a nosotros. Subite al trineo conmigo — tenemos 60 segundos para repartir regalos, esquivar al Grinch y hacer todas las entregas que podamos 🎄",
      personajeSrc: "/adviento/assets/dia-16/nosotros.jpg",
      duracionSeg: 60,
      mensajeExito:
        "Misión cumplida, equipo. Gracias por bancar siempre del otro lado del trineo. Te amo, Tuty.",
    },
  ],
};

const dia15: Day = {
  numero: 15,
  blocks: [
    {
      type: "nota",
      title: "Mitad del camino",
      body:
        "Ya pasamos la mitad del adviento. 10 días más y rompemos el pan dulce.\n\n" +
        "Mientras tanto — esto es para vos:",
      signature: "— Juampi",
    },
    {
      type: "voucher",
      titulo: "Vale por tu día",
      descripcion:
        "Un día entero elegido por vos. Desayuno, almuerzo, película, actividad, cena. Vos mandás, yo ejecuto. Canjeable antes del 31 de enero.",
      icono: "🎟️",
      codigo: "TUDIA-2026",
    },
  ],
};

export const DIAS: Day[] = [
  dia1,
  dia2,
  dia3,
  dia4,
  dia5,
  dia6,
  dia7,
  dia8,
  dia9,
  dia10,
  dia11,
  dia12,
  dia13,
  dia14,
  dia15,
  dia16,
  dia17,
  dia18,
  dia19,
  dia20,
  dia21,
  dia22,
  dia23,
  dia24,
  dia25,
];

export function obtenerDia(numero: number): Day | undefined {
  return DIAS.find((d) => d.numero === numero);
}

export const DIA_DEMO: Day = {
  numero: 0,
  titulo: "Demo · un ejemplo de cada bloque",
  blocks: [
    {
      type: "nota",
      title: "Bloque: Nota",
      body: `Esto es una nota. Sirve para cartas, dedicatorias, textos largos.

Soporta saltos de línea y usa una tipografía manuscrita.`,
      signature: "— Demo",
    },
    {
      type: "foto",
      src: "https://picsum.photos/seed/adviento-foto/600/600",
      caption: "Bloque: Foto (estilo polaroid)",
    },
    {
      type: "galeria",
      fotos: [
        { src: "https://picsum.photos/seed/adv-g1/500/500", caption: "Galería · 1" },
        { src: "https://picsum.photos/seed/adv-g2/500/500", caption: "Galería · 2" },
        { src: "https://picsum.photos/seed/adv-g3/500/500", caption: "Galería · 3" },
      ],
    },
    {
      type: "video",
      youtubeId: "9gP2OcqVvjQ",
      caption: "Bloque: Video (YouTube embed)",
    },
    {
      type: "audio",
      src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      title: "Bloque: Audio",
      description: "Para notas de voz tuyas, grabaciones, lo que quieras.",
    },
    {
      type: "cancion",
      spotifyId: "2FRnf9qhLbvw8fu4IBXx78",
      nota: "Bloque: Canción (embed de Spotify).",
    },
    {
      type: "voucher",
      titulo: "Cena sorpresa",
      descripcion: "Canjeable por una cena romántica elegida por mí, cuando vos quieras.",
      icono: "🍷",
      codigo: "AMOR-001",
    },
    {
      type: "rasca",
      mensaje: "¡Sorpresa! Te amo infinito ✨",
      hint: "Rascá con el dedo para descubrir",
    },
  ],
};
