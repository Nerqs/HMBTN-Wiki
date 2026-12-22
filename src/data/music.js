// As 36 músicas, na ordem do disco. Só têm nome as que o código do jogo diz onde tocam
// (função 800BCB5C e a música de cada área); as outras ficam numeradas até alguém reconhecer.
export const SONGS = 36;
export const SONG_NAMES = {
  1: ['🌸 Primavera', '🌸 Spring', '🌸 Primavera'],
  2: ['☀️ Verão', '☀️ Summer', '☀️ Verano'],
  3: ['🍂 Outono', '🍂 Fall', '🍂 Otoño'],
  4: ['❄️ Inverno', '❄️ Winter', '❄️ Invierno'],
  14: ['⛪ Igreja', '⛪ Church', '⛪ Iglesia'],
  22: ['🌧️ Chuva', '🌧️ Rain', '🌧️ Lluvia'],
  23: ['🌀 Tempestade', '🌀 Storm', '🌀 Tormenta'],
  24: ['🏖️ Praia à noite', '🏖️ Beach at night', '🏖️ Playa de noche'],
  25: ['🏖️ Praia de dia', '🏖️ Beach by day', '🏖️ Playa de día'],
  27: ['🏘️ Vila e casas', '🏘️ Village and houses', '🏘️ Pueblo y casas'],
  28: ['🌙 Noite', '🌙 Night', '🌙 Noche'],
};
export const songName = (n, lang) => SONG_NAMES[n]?.[{ pt: 0, en: 1, es: 2 }[lang]];
export const MUSIC_TEXT = {
  pt: {
    nav: 'Músicas', title: 'Músicas do jogo',
    intro: 'As 36 músicas saem do seu próprio disco e ficam só neste aparelho. Toque numa para ouvir.',
    need: 'Para ouvir, importe o seu disco. Se você já importou antes, importe de novo: as músicas são novidade.',
    needBtn: 'Importar o disco',
    song: (n) => `Música ${n}`, making: 'Preparando a música…', prev: 'Anterior', next: 'Próxima', repeat: 'Repetir',
    error: 'Não deu para tocar esta música.', unnamed: 'As numeradas ainda não têm nome: não achei no código do jogo onde elas tocam.',
  },
  en: {
    nav: 'Music', title: 'Game music',
    intro: 'The 36 songs come from your own disc and stay on this device only. Tap one to listen.',
    need: 'To listen, import your disc. If you imported it before, import it again: music is new.',
    needBtn: 'Import the disc',
    song: (n) => `Song ${n}`, making: 'Preparing the song…', prev: 'Previous', next: 'Next', repeat: 'Repeat',
    error: 'This song could not be played.', unnamed: 'The numbered ones have no name yet: the game code did not show where they play.',
  },
  es: {
    nav: 'Música', title: 'Música del juego',
    intro: 'Las 36 canciones salen de tu propio disco y se quedan solo en este dispositivo. Toca una para escucharla.',
    need: 'Para escuchar, importa tu disco. Si ya lo importaste antes, impórtalo otra vez: la música es nueva.',
    needBtn: 'Importar el disco',
    song: (n) => `Canción ${n}`, making: 'Preparando la canción…', prev: 'Anterior', next: 'Siguiente', repeat: 'Repetir',
    error: 'No se pudo reproducir esta canción.', unnamed: 'Las numeradas aún no tienen nombre: el código del juego no mostró dónde suenan.',
  },
};
