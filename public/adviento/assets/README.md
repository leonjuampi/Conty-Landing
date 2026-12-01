# Assets del Calendario de Adviento

Acá va todo el contenido (fotos, videos, audios) que vamos usando para cada día del calendario.

## Cómo organizar

Hay una carpeta por día: `dia-02/`, `dia-03/`, ... `dia-25/`.

Dentro de cada carpeta podés poner cualquier archivo con el nombre que quieras:

```
public/adviento/assets/
├── dia-02/
│   ├── nosotros-playa.jpg
│   ├── nota.txt
│   └── audio-buenos-dias.mp3
├── dia-03/
│   └── video-sorpresa.mp4
└── ...
```

## Cómo usar los archivos desde el código

Cada archivo acá queda servido en la URL:

```
/adviento/assets/dia-02/nombre-del-archivo.ext
```

Después eso lo cableo en `src/pages/adviento/content/dias.ts`.

## Tipos de bloques disponibles

Cuando me pases el contenido de un día, me podés decir cosas como:

- **Nota**: "subí a dia-02 un `nota.txt` con este texto" o me lo pegás acá en el chat.
- **Foto**: "subí `foto.jpg` en dia-03, caption: 'Nuestro primer finde en Mar del Plata'".
- **Galería**: varias fotos + un caption por foto.
- **Video**: `video.mp4` en la carpeta, o un link de YouTube.
- **Audio**: `audio.mp3` grabado desde tu celu + título + descripción.
- **Canción**: me pasás el link de Spotify o YouTube + una nota de por qué la elegiste.
- **Voucher**: título + descripción + ícono (emoji) + código opcional.
- **Rasca y gana**: mensaje oculto que aparece al rascar.

## Tips

- **Fotos**: idealmente en 1200px de lado largo, formato `.jpg` o `.webp`. No hace falta cuadradas, el estilo polaroid las recorta.
- **Audios**: `.mp3` o `.m4a`. Si querés grabarte desde el celu, perfecto — mandalo tal cual.
- **Videos**: si son cortos (<30s), subilos acá como `.mp4`. Si son más largos, mejor subilos a YouTube como *No listado* y pasame el ID.
- **Nombres**: sin espacios, sin acentos. `nosotros-playa.jpg` ✅ `Nosotros en la Playa.jpg` ❌

## Flujo de laburo

1. Subís el contenido de un día a su carpeta y me avisás ("dia-05 listo, mirá").
2. Yo lo cableo en `dias.ts` y verifico que se vea bien.
3. Commit + push → aparece live en `conty.com/adviento`.
