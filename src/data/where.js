// "Como conseguir" de cada item que não cabe no texto da categoria (fatos do jogo, com nossas palavras).
// Fontes: tabela de preços do próprio jogo; lojas conferidas no Harvest Moon Wiki (fandom) e no Almar's Guides.
import { TOOLS } from './guides.js';

const T = {
  pt: {
    start: 'Você começa o jogo com ela.',
    upgrade: (base, ore, cost) => `Melhoria na Ferraria do Saibara: ${base} + 1 ${ore} + ${cost}G. Ele fica 3 dias com a ferramenta.`,
    blacksmith: 'Vendida na Ferraria do Saibara.',
    yodel: 'Vendido no Rancho Yodel.',
    yodelPoultry: 'Vendido no Rancho Yodel e na Granja de galinhas.',
    feather: 'No Supermercado por 1.000G, quando alguma moça chega ao coração laranja. O Won também pode aparecer na fazenda oferecendo por 3.000G. Use para pedir em casamento (coração vermelho e casa com a 2ª ampliação).',
    rod: 'Presente do Greg: fale com ele no píer da praia, sextas, sábados ou domingos, das 7h às 10h ou das 19h às 22h.',
    pole: 'O Greg dá a vara melhor depois que você tiver 50 peixes ou mais no seu lago.',
    market: 'Vendida no Supermercado.',
    kitchen: 'Encomendada pelo telefone da Pousada (10G a ligação), depois de ver o canal de compras na TV. Precisa da cozinha (1ª ampliação da casa).',
    ball: 'Vendida pelo Won. Brinque com o cachorro para ele ficar mais esperto.',
    vase: 'O Won aparece oferecendo depois da 2ª ampliação da casa.',
    trash: 'Lixo pescado no mar ou no rio. Não vale nada.',
  },
  en: {
    start: 'You start the game with it.',
    upgrade: (base, ore, cost) => `Upgrade at Saibara's Blacksmith: ${base} + 1 ${ore} + ${cost}G. He keeps the tool 3 days.`,
    blacksmith: "Sold at Saibara's Blacksmith.",
    yodel: 'Sold at Yodel Ranch.',
    yodelPoultry: 'Sold at Yodel Ranch and the Poultry Farm.',
    feather: 'At the Supermarket for 1,000G once a girl reaches an orange heart. Won may also come to your farm offering it for 3,000G. Use it to propose (red heart and the house\'s 2nd extension).',
    rod: 'A gift from Greg: talk to him on the beach pier on Friday, Saturday or Sunday, 7–10 AM or 7–10 PM.',
    pole: 'Greg gives you the better rod once you have 50 or more fish in your pond.',
    market: 'Sold at the Supermarket.',
    kitchen: 'Ordered by phone at the Inn (10G a call) after you see the TV shopping channel. Needs the kitchen (the house\'s 1st extension).',
    ball: 'Sold by Won. Play with your dog to make it smarter.',
    vase: 'Won comes offering it after the house\'s 2nd extension.',
    trash: 'Junk fished up in the sea or the river. Worth nothing.',
  },
  es: {
    start: 'Empiezas el juego con ella.',
    upgrade: (base, ore, cost) => `Mejora en la Herrería de Saibara: ${base} + 1 ${ore} + ${cost}G. Se queda la herramienta 3 días.`,
    blacksmith: 'Se vende en la Herrería de Saibara.',
    yodel: 'Se vende en el Rancho Yodel.',
    yodelPoultry: 'Se vende en el Rancho Yodel y en la Granja avícola.',
    feather: 'En el Supermercado por 1.000G cuando alguna chica llega al corazón naranja. Won también puede ir a tu granja a ofrecerla por 3.000G. Sirve para pedir matrimonio (corazón rojo y la 2.ª ampliación de la casa).',
    rod: 'Regalo de Greg: habla con él en el muelle de la playa viernes, sábado o domingo, de 7 a 10 h o de 19 a 22 h.',
    pole: 'Greg te da la caña mejor cuando tienes 50 peces o más en tu estanque.',
    market: 'Se vende en el Supermercado.',
    kitchen: 'Se encarga por el teléfono de la Posada (10G la llamada) después de ver el canal de compras en la tele. Necesita la cocina (1.ª ampliación de la casa).',
    ball: 'La vende Won. Juega con el perro para que se vuelva más listo.',
    vase: 'Won viene a ofrecerlo después de la 2.ª ampliación de la casa.',
    trash: 'Basura pescada en el mar o el río. No vale nada.',
  },
};

const KEY = {
  26: 'blacksmith', 27: 'blacksmith', 28: 'blacksmith', 29: 'yodel', 30: 'yodelPoultry', 31: 'yodel', 32: 'yodel',
  33: 'feather', 56: 'rod', 57: 'pole', 100: 'market', 109: 'market', 110: 'market', 101: 'ball', 113: 'vase',
  114: 'kitchen', 115: 'kitchen', 116: 'kitchen', 117: 'kitchen', 118: 'kitchen', 119: 'kitchen', 120: 'kitchen', 121: 'kitchen',
  233: 'trash', 234: 'trash', 235: 'trash', 236: 'trash',
};

/** texto de "como conseguir" próprio do item, ou null (usa o da categoria). name(id) dá o nome no idioma. */
export function whereFor(id, lang, name) {
  const t = T[lang] || T.pt;
  for (const b of TOOLS.base) {
    if (id === b) return t.start;
    if (id > b && id <= b + 4) {
      const u = TOOLS.upgrades[id - b - 1];
      return t.upgrade(name(id - 1), name(u.ore), u.cost.toLocaleString('pt-BR'));
    }
  }
  return KEY[id] ? t[KEY[id]] : null;
}
