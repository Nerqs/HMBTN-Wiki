// Textos das páginas de ferramentas, mina e peixes comuns (fatos do jogo, escritos com nossas palavras).
export const TOOLS = {
  base: [1, 6, 11, 16, 21], // foice, enxada, machado, martelo, regador (o item do nível 1)
  upgrades: [
    { cost: 1000, ore: 124 },
    { cost: 2000, ore: 123 },
    { cost: 3000, ore: 122 },
    { cost: 5000, ore: 96 },
  ],
  shop: [26, 27, 28, 29, 30, 31, 32, 33, 56, 57, 109, 110, 114, 115, 116, 117, 118, 119, 120, 121, 319, 320, 321],
  text: {
    pt: {
      title: 'Ferramentas',
      intro: 'Você começa com foice, enxada, machado, martelo e regador. O Saibara, na Ferraria, melhora cada uma em quatro níveis.',
      howTitle: 'Como melhorar no Saibara',
      how: [
        'Leve a ferramenta, o minério do nível e o dinheiro. Ele fica com ela por 3 dias.',
        'A Ferraria abre das 10h às 16h e fecha às quintas e em dias de festival. Se o dia de buscar cair num desses, busque no dia aberto seguinte.',
        'Melhore uma de cada vez: enquanto a ferramenta está com ele, você fica sem ela.',
        'Os minérios saem da Mina da cascata, cavando o chão com a enxada.',
        'Use o diário para anotar: em “Lembretes”, toque em “Deixei uma ferramenta no Saibara”.',
      ],
      useTitle: 'Usar também conta',
      use: 'Quanto mais você usa uma ferramenta, mais ela sobe de nível sozinha. Ferramentas melhores podem ser carregadas (segure o botão) para trabalhar várias casas de uma vez.',
      levels: 'Níveis',
      cost: 'Custo',
      shopTitle: 'Outras ferramentas e utensílios',
      basic: 'Básica',
      shopNote: 'Preços da tabela do jogo.',
    },
    en: {
      title: 'Tools',
      intro: 'You start with a sickle, hoe, ax, hammer and watering can. Saibara, at the Blacksmith, upgrades each one through four levels.',
      howTitle: 'How to upgrade at Saibara\'s',
      how: [
        'Bring the tool, that level\'s ore and the money. He keeps it for 3 days.',
        'The Blacksmith is open 10 AM to 4 PM and closed on Thursdays and festival days. If pick-up day lands on one of those, go the next open day.',
        'Upgrade one at a time: you are without the tool while he has it.',
        'Ores come from the Waterfall Mine, by digging with the hoe.',
        'Track it in the diary: under “Reminders”, tap “I left a tool with Saibara”.',
      ],
      useTitle: 'Using it counts too',
      use: 'The more you use a tool, the more it levels up on its own. Better tools can be charged (hold the button) to work several tiles at once.',
      levels: 'Levels',
      cost: 'Cost',
      shopTitle: 'Other tools and utensils',
      basic: 'Basic',
      shopNote: 'Prices from the game\'s table.',
    },
    es: {
      title: 'Herramientas',
      intro: 'Empiezas con hoz, azada, hacha, martillo y regadera. Saibara, en la Herrería, mejora cada una en cuatro niveles.',
      howTitle: 'Cómo mejorar con Saibara',
      how: [
        'Lleva la herramienta, el mineral del nivel y el dinero. Se queda con ella 3 días.',
        'La Herrería abre de 10 a 16 h y cierra los jueves y los días de festival. Si el día de recoger cae en uno de esos, ve el siguiente día abierto.',
        'Mejora una cada vez: mientras la tiene él, te quedas sin ella.',
        'Los minerales salen de la Mina de la cascada, cavando con la azada.',
        'Anótalo en el diario: en “Recordatorios”, toca “Dejé una herramienta con Saibara”.',
      ],
      useTitle: 'Usarla también cuenta',
      use: 'Cuanto más usas una herramienta, más sube de nivel por sí sola. Las mejores se pueden cargar (mantén el botón) para trabajar varias casillas a la vez.',
      levels: 'Niveles',
      cost: 'Coste',
      shopTitle: 'Otras herramientas y utensilios',
      basic: 'Básica',
      shopNote: 'Precios de la tabla del juego.',
    },
  },
};

export const MINES = {
  list: [
    { id: 'waterfall', place: 'mine', ores: [312, 124, 123, 122, 96], berry: true },
    { id: 'winter', place: 'winter_mine', ores: [312, 96, 97, 98], berry: true },
  ],
  text: {
    pt: {
      title: 'Minas',
      intro: 'O tempo para dentro das minas, então só a sua energia limita quanto você cava.',
      how: [
        'Cada mina tem 10 andares, sorteados a cada visita.',
        'Cave com a enxada para achar itens e a escada escondida para descer.',
        'A escada nunca fica nas casas da borda. Procure na sala do canto oposto (na diagonal) à que você chegou.',
        'Para sair, suba a escada do andar em que está: você volta para fora.',
        'Coma e beba antes de descer. Se a energia acabar, você desmaia.',
      ],
      waterfall: { name: 'Mina da cascata', where: 'Atrás da cascata, perto da fonte termal. Aberta o ano todo.', note: 'Minérios para melhorar as ferramentas. Uma Power Berry pode aparecer cavando em qualquer andar.' },
      winter: { name: 'Mina de inverno', where: 'Na ilha do lago do Monte da Mãe. Só dá para chegar no inverno, quando o lago congela.', note: 'Adamantita para as máquinas (maionese, queijo, lã) e Oricalco. Há uma Power Berry escondida atrás da entrada e outra cavando nos andares. A receita de ketchup também pode sair. No fundo, uma caverna com lago onde se pesca o Bagre.' },
      ores: 'O que sai',
      sell: 'venda',
    },
    en: {
      title: 'Mines',
      intro: 'Time stops inside the mines, so only your stamina limits how much you dig.',
      how: [
        'Each mine has 10 floors, shuffled on every visit.',
        'Dig with the hoe to find items and the hidden ladder down.',
        'The ladder is never on the edge tiles. Look in the room diagonally opposite the one you arrived in.',
        'To leave, climb the ladder on the floor you are on: you go back outside.',
        'Eat and drink before going down. If your stamina runs out, you faint.',
      ],
      waterfall: { name: 'Waterfall Mine', where: 'Behind the waterfall, near the hot spring. Open all year.', note: 'Ores to upgrade your tools. A Power Berry can turn up while digging on any floor.' },
      winter: { name: 'Winter Mine', where: 'On the island in the lake on Mother\'s Hill. Only reachable in winter, when the lake freezes.', note: 'Adamantite for the makers (mayonnaise, cheese, yarn) and Orichalcum. One Power Berry is hidden behind the entrance and another can be dug up on the floors. The ketchup recipe can turn up too. At the bottom, a cave with a lake where you catch the Catfish.' },
      ores: 'What you find',
      sell: 'sells for',
    },
    es: {
      title: 'Minas',
      intro: 'El tiempo se detiene dentro de las minas, así que solo tu energía limita cuánto cavas.',
      how: [
        'Cada mina tiene 10 pisos, que cambian en cada visita.',
        'Cava con la azada para encontrar objetos y la escalera escondida para bajar.',
        'La escalera nunca está en las casillas del borde. Búscala en la sala de la esquina opuesta (en diagonal) a la que llegaste.',
        'Para salir, sube la escalera del piso en que estás: vuelves afuera.',
        'Come y bebe antes de bajar. Si se te acaba la energía, te desmayas.',
      ],
      waterfall: { name: 'Mina de la cascada', where: 'Detrás de la cascada, cerca de las aguas termales. Abierta todo el año.', note: 'Minerales para mejorar las herramientas. Puede salir una Power Berry cavando en cualquier piso.' },
      winter: { name: 'Mina de invierno', where: 'En la isla del lago del Monte de la Madre. Solo se llega en invierno, cuando el lago se congela.', note: 'Adamantita para las máquinas (mayonesa, queso, lana) y Oricalco. Hay una Power Berry escondida detrás de la entrada y otra cavando en los pisos. También puede salir la receta del kétchup. Al fondo, una cueva con un lago donde se pesca el Siluro.' },
      ores: 'Qué sale',
      sell: 'venta',
    },
  },
};

export const COMMON_FISH = {
  ids: [163, 162, 161],
  text: {
    pt: { title: 'Peixes comuns', intro: 'Fora os lendários, o jogo só tem três tamanhos de peixe. Eles saem no mar, no rio e nos lagos, em qualquer estação.' },
    en: { title: 'Common fish', intro: 'Besides the legendary ones, the game only has three fish sizes. They bite in the sea, the river and the lakes, in any season.' },
    es: { title: 'Peces comunes', intro: 'Aparte de los legendarios, el juego solo tiene tres tamaños de pez. Pican en el mar, el río y los lagos, en cualquier estación.' },
  },
};
