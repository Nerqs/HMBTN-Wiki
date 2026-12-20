# Wiki Back to Nature

Guia rápido, offline e sem anúncios de **Harvest Moon: Back to Nature** (PS1), em português, inglês e espanhol.
Funciona no navegador do PC e pode ser instalado no celular Android como app (PWA).

## Rodar no PC

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```
npm install
npm run dev
```

Abra http://localhost:4321 no navegador.

Para gerar a versão final (pasta `dist/`): `npm run build`, e `npm run preview` para ver.

## Imagens do jogo

A wiki não traz nenhuma imagem do jogo. Na página **Importar jogo**, a pessoa escolhe o `.bin` do próprio disco
(Harvest Moon: Back to Nature, USA, SLUS-01115) e a wiki extrai retratos, ícones de itens e mapas ali mesmo,
no navegador, e guarda no aparelho (IndexedDB). Nada é enviado para a internet. O código está em `src/lib/disc.js`,
baseado no `3ds/ui_art.c` do port do 3DS.

`ferramentas/` tem as versões em Python usadas para estudar o disco (precisam do `A_FILE.BIN` já extraído).

## Onde fica cada coisa

- `src/data/*.json`: todo o conteúdo (em `items.json`, `game` é o número do item no jogo) (pessoas, festivais, plantações, power berries, pesca, nomes de itens e lugares nos 3 idiomas). Para corrigir ou adicionar algo, é só editar aqui.
- `src/i18n/ui.js`: textos da interface nos 3 idiomas.
- `src/pages/[lang]/`: as páginas.
- `src/lib/search-client.js`: a busca geral (MiniSearch, ignora acentos e aceita erro de digitação).
- `scripts/gen-sw.mjs`: gera o modo offline depois do build.

## Publicar no GitHub Pages

Faça o build com `SITE_BASE=/HMBTN-Wiki npm run build` (o nome do repositório) e publique a pasta `dist/`.

## Fontes

Fatos levantados de [Ranch Story Wiki](https://wiki.ranchstory.farm/index.php/Harvest_Moon:_Back_to_Nature) e
[Almar's Guides](https://almarsguides.com/retro/walkthroughs/ps1/games/harvestmoonbacktonature/), com textos reescritos.
Harvest Moon: Back to Nature © Marvelous / Natsume. Projeto de fã, sem fins lucrativos.
