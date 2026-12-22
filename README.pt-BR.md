# Wiki Back to Nature

*[Read in English](README.md)*

Um guia rápido, offline e sem anúncios de *Harvest Moon: Back to Nature* (PlayStation), em **português,
inglês e espanhol**. Funciona em qualquer navegador, pode ser instalado no celular Android como app e é
organizado como o diário de um fazendeiro: o que fazer hoje vem primeiro, e o resto está a um toque.

**[Baixe o app para Android](https://github.com/Nerqs/HMBTN-Wiki/releases/latest)** (o arquivo `.apk` da última versão).

> **Nenhum arquivo do jogo está neste repositório.** As imagens (rostos, ícones de itens, mapas) e as
> músicas do jogo vêm **do seu próprio disco**, lidas no seu próprio aparelho. Veja
> [Imagens e músicas do seu jogo](#imagens-e-músicas-do-seu-jogo).

| Seu dia | O calendário da estação | Moradores |
|---|---|---|
| ![A data no jogo, o botão Dormir e o calendário da estação](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-diary.png) | ![Festivais, aniversários e dias bons para corações](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-calendar.png) | ![A página da Ann: aniversário, onde encontrar, rival e presentes que adora](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-person.png) |

| Itens e presentes | Busca em tudo | Dicas e mitos |
|---|---|---|
| ![O nabo: preço, como conseguir, receitas e quem gosta](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-item.png) | ![Buscando ovo](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-search.png) | ![Boatos famosos, conferidos um por um](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-tips.png) |

| Power Berries | Meu save: fazenda | Meu save: garotas |
|---|---|---|
| ![Lista das berries, guardada no aparelho](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-berries.png) | ![Editando nomes, dinheiro, materiais e construções](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-save-farm.png) | ![Cor do coração, amor e amizade de cada garota](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-save-girls.png) |

![A wiki no computador, com o menu ao lado](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/pt-desktop.png)

As imagens ficam na versão [readme-media](https://github.com/Nerqs/HMBTN-Wiki/releases/tag/readme-media),
fora do código, porque mostram arte importada do jogo.

## O que tem

- **Meu dia.** A data e o dia da semana no jogo, um botão *Dormir* que passa para o dia seguinte e leva
  junto o que ficou por fazer, suas anotações e lembretes (os três dias do Saibara, colheitas,
  aniversários, o seu também, e os animais: quando o ovo choca, quando a vaca ou a ovelha dá cria e quando o
  filhote vira adulto). Escolha sua namorada e o diário mostra os presentes que ela adora, os dias
  bons e os eventos de coração.
- **Calendário.** Festivais e aniversários de cada estação.
- **Moradores.** As 32 pessoas: aniversário, onde encontrar e como cada uma reage a cada presente, tirado
  da tabela do próprio jogo. As cinco garotas têm seus eventos e cores de coração.
- **Eventos.** As cenas dos moradores e dos casais rivais: quando, onde e o que precisa para ver cada uma.
  Dá para filtrar por estação, e elas também aparecem na página de cada pessoa.
- **Itens e receitas.** 259 itens com preço e como conseguir, e 60 receitas com seus utensílios.
- **A fazenda.** Plantações com planejador (amadurece antes de a estação acabar? quanto rende um saco?),
  as 10 Power Berries e como pegar cada uma, a Mystic Berry e o que ela faz, pesca, minas, ferramentas e as construções do Gotz.
- **Dicas e mitos.** Boatos famosos sobre o jogo, cada um conferido, com o veredito e a fonte.
- **Músicas.** As 36 músicas do jogo num toca-discos, tocadas a partir do seu próprio disco.
- **Meu save.** Abra seu cartão de memória e edite: nomes, dinheiro, madeira e ração, tamanho da mochila,
  casa, galinheiro, celeiro, estufa e as máquinas, amor e amizade das garotas, moradores, animais e os
  Duendes da Colheita. As mudanças seguem as regras do jogo, e as somas de verificação são corrigidas
  para o jogo carregar. Funciona com cartões de PlayStation (`.mcd`, `.mcr`, `.srm`, `.gme`, `.mcs`),
  inclusive o cartão do port de 3DS. O save aberto fica no aparelho até você escolher fechar.
- **Busca.** Uma caixa para tudo. Ignora acentos e perdoa erros de digitação.
- **Offline.** Depois da primeira visita funciona sem internet, e pode ser instalada como app.

## Imagens e músicas do seu jogo

A wiki traz seus próprios ícones e ilustrações. A arte do jogo nunca está neste repositório: na página
**Importar jogo** você escolhe o `.bin` do seu próprio disco (*Harvest Moon: Back to Nature*, USA,
SLUS-01115) e a wiki extrai os retratos, ícones e descrições dos itens, os mapas da cidade e as 36 músicas ali
mesmo, no navegador. Eles ficam guardados no seu aparelho (IndexedDB) e nada é enviado para lugar nenhum.

Na mesma página dá para adicionar seus próprios prints das construções.

## Como rodar

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

**No Windows:** dê dois cliques em `abrir-wiki.bat`. Ele monta a wiki quando precisa e abre no navegador;
para sair, feche a janela preta. A primeira vez demora mais e precisa de internet.

Pelo terminal:

```
npm install
npm run dev
```

Depois abra http://localhost:4321.

- `npm run build` gera o site final em `dist/`, e `npm run preview` mostra ele.
- **GitHub Pages:** faça o build com `SITE_BASE=/HMBTN-Wiki npm run build` (o nome do repositório) e
  publique `dist/`.
- **App para Android:** o workflow *APK* (`.github/workflows/apk.yml`) monta o app no GitHub quando
  iniciado à mão, em *Actions*. Precisa do Node 24. No PC: `npm run apk` e depois abra `android/` no
  Android Studio.

## Onde fica cada coisa

| Caminho | O quê |
|---|---|
| `src/data/` | Todo o conteúdo: pessoas, eventos, festivais, plantações, berries, peixes, itens, receitas, dicas. Para corrigir ou adicionar algo, edite aqui. |
| `src/i18n/` | Os textos da interface nos três idiomas. |
| `src/pages/[lang]/` | As páginas. |
| `src/lib/save.js` | O leitor e editor do cartão de memória. |
| `src/lib/disc.js` | O importador que lê seu disco no navegador. |
| `src/lib/song.js` | O tocador que recria o som do PlayStation. |
| `src/lib/search-client.js` | A busca (MiniSearch). |
| `public/icones/`, `public/ilustracoes/` | Os ícones e ilustrações da própria wiki. |
| `ferramentas/` | Ferramentas em Python usadas para estudar o disco. |
| `scripts/` | Ajudantes do build (modo offline, catálogo) e o que abre a wiki no Windows. |

## Legal

Projeto de fã, sem ligação com Natsume, Marvelous ou Sony. *Harvest Moon: Back to Nature* e sua arte
pertencem aos seus donos. Você precisa da sua própria cópia do jogo para ver as imagens e ouvir as músicas dele na wiki.

## Créditos

- Fatos levantados na [Ranch Story Wiki](https://wiki.ranchstory.farm/index.php/Harvest_Moon:_Back_to_Nature)
  e nos [Almar's Guides](https://almarsguides.com/retro/walkthroughs/ps1/games/harvestmoonbacktonature/),
  com os textos reescritos. Os eventos e os mitos têm a fonte
  em cada um. Preços, gostos de presentes e prazos dos animais são lidos do próprio jogo.
- [HMBTN-ReFarmed-3DS](https://github.com/Nerqs/HMBTN-ReFarmed-3ds), o port de 3DS ao lado do qual esta
  wiki nasceu: o leitor do disco e o formato do save vêm do estudo dele.
- Nomes dos itens em português da [tradução](https://github.com/GabriPires/traducao-hm-btn-ptbr) do GabriPires.
- Ícones e ilustrações feitos para este projeto.
- Feita com [Astro](https://astro.build), [MiniSearch](https://lucaong.github.io/minisearch/) e
  [Capacitor](https://capacitorjs.com).
