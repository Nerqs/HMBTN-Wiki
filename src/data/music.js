// As 36 músicas, na ordem do disco. Só as das estações têm nome por enquanto; o Jean vai dar nome às outras.
export const SONGS = 36;
export const SONG_NAMES = {
  1: ['Primavera', 'Spring', 'Primavera'],
  2: ['Verão', 'Summer', 'Verano'],
  3: ['Outono', 'Fall', 'Otoño'],
  4: ['Inverno', 'Winter', 'Invierno'],
};
// as das estações ganham um cartão com a cor e o ícone da estação
export const SEASON_SONGS = { 1: ['spring', 'primavera'], 2: ['summer', 'verao'], 3: ['fall', 'outono'], 4: ['winter', 'inverno'] };
export const songName = (n, lang) => SONG_NAMES[n]?.[{ pt: 0, en: 1, es: 2 }[lang]];
export const MUSIC_TEXT = {
  pt: {
    nav: 'Músicas', title: 'Músicas do jogo',
    intro: 'As 36 músicas saem do seu próprio disco e ficam só neste aparelho. Toque numa para ouvir.',
    need: 'Para ouvir, importe o seu disco. Se você já importou antes, importe de novo: as músicas são novidade.',
    needBtn: 'Importar o disco',
    song: (n) => `Música ${n}`, making: 'Preparando a música…', prev: 'Anterior', next: 'Próxima', repeat: 'Repetir',
    error: 'Não deu para tocar esta música.',
    seasons: 'As quatro estações', others: 'Estante de discos', pick: 'Escolha um disco para tocar', of: (n) => `Disco ${n} de ${SONGS}`,
    play: 'Tocar', pause: 'Pausar', seek: 'Posição na música', volume: 'Volume',
  },
  en: {
    nav: 'Music', title: 'Game music',
    intro: 'The 36 songs come from your own disc and stay on this device only. Tap one to listen.',
    need: 'To listen, import your disc. If you imported it before, import it again: music is new.',
    needBtn: 'Import the disc',
    song: (n) => `Song ${n}`, making: 'Preparing the song…', prev: 'Previous', next: 'Next', repeat: 'Repeat',
    error: 'This song could not be played.',
    seasons: 'The four seasons', others: 'Record shelf', pick: 'Pick a record to play', of: (n) => `Record ${n} of ${SONGS}`,
    play: 'Play', pause: 'Pause', seek: 'Position in the song', volume: 'Volume',
  },
  es: {
    nav: 'Música', title: 'Música del juego',
    intro: 'Las 36 canciones salen de tu propio disco y se quedan solo en este dispositivo. Toca una para escucharla.',
    need: 'Para escuchar, importa tu disco. Si ya lo importaste antes, impórtalo otra vez: la música es nueva.',
    needBtn: 'Importar el disco',
    song: (n) => `Canción ${n}`, making: 'Preparando la canción…', prev: 'Anterior', next: 'Siguiente', repeat: 'Repetir',
    error: 'No se pudo reproducir esta canción.',
    seasons: 'Las cuatro estaciones', others: 'Estante de discos', pick: 'Elige un disco para escuchar', of: (n) => `Disco ${n} de ${SONGS}`,
    play: 'Reproducir', pause: 'Pausar', seek: 'Posición en la canción', volume: 'Volumen',
  },
};
