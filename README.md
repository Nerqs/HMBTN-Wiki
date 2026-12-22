# Back to Nature Wiki

*[Leia em português](README.pt-BR.md)*

A fast, offline, ad-free guide to *Harvest Moon: Back to Nature* (PlayStation), in **English, Portuguese
and Spanish**. It works in any browser, installs on an Android phone as an app, and is laid out as a
farmer's diary: what to do today comes first, and everything else is one tap away.

**[Download the Android app](https://github.com/Nerqs/HMBTN-Wiki/releases/latest)** (the `.apk` file in the latest release).

> **No game files are in this repository.** The game's pictures (faces, item icons, maps) and music
> come from **your own disc**, read on your own device. See
> [Pictures and music from your game](#pictures-and-music-from-your-game).

| Your day | The season's calendar | Villagers |
|---|---|---|
| ![Today's date in the game, the Sleep button and the season calendar](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-diary.png) | ![Festivals, birthdays and good days for hearts](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-calendar.png) | ![Ann's page: birthday, where to find her, rival and loved gifts](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-person.png) |

| Items and gifts | Search everything | Tips and myths |
|---|---|---|
| ![The turnip: price, how to get it, recipes and who likes it](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-item.png) | ![Searching for egg](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-search.png) | ![Famous rumours, checked one by one](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-tips.png) |

| Power Berries | My save: farm | My save: girls |
|---|---|---|
| ![A checklist of the berries, kept on the device](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-berries.png) | ![Editing names, money, materials and buildings](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-save-farm.png) | ![Heart colour, love and friendship of each girl](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-save-girls.png) |

![The wiki on a computer, with the menu on the side](https://github.com/Nerqs/HMBTN-Wiki/releases/download/readme-media/en-desktop.png)

The pictures are kept in the [readme-media](https://github.com/Nerqs/HMBTN-Wiki/releases/tag/readme-media)
release, not in the code, because they show art imported from the game.

## What is in it

- **My day.** The game's date and weekday, a *Sleep* button that moves to the next day and carries over
  what you didn't finish, your notes, and reminders (Saibara's three days, crops to harvest, birthdays, yours too,
  and your animals: when an egg hatches, when a cow or sheep gives birth and when the young one grows up). Choose your
  sweetheart and the diary shows her loved gifts, good days and heart events.
- **Calendar.** Festivals and birthdays for each season.
- **Villagers.** All 32 people: birthday, where to find them, and how each one reacts to every gift,
  taken from the game's own table. The five girls have their heart events and colours.
- **Events.** The villagers' and rival couples' scenes: when, where and what it takes to see each one.
  You can filter them by season, and they also show on each person's page.
- **Items and recipes.** 259 items with prices and how to get them, and 60 recipes with their utensils.
- **The farm.** Crops with a planner (does it ripen before the season ends? how much does a bag make?),
  the 10 Power Berries and how to get each one, the Mystic Berry and what it does, fishing, the mines, tools and Gotz's buildings.
- **Tips and myths.** Famous rumours about the game, each one checked, with a verdict and its source.
- **Music.** The game's 36 songs on a record player, played from your own disc.
- **My save.** Open your memory card and edit it: names, money, lumber and feed, rucksack size,
  house, coop, barn, greenhouse and the makers, the girls' love and friendship, villagers, animals and
  the Harvest Sprites. Changes follow the game's own rules, and the checksums are fixed so the game
  loads it. Works with PlayStation memory cards (`.mcd`, `.mcr`, `.srm`, `.gme`, `.mcs`), including the 3DS port's card.
  The open save stays on the device until you choose to close it.
- **Search.** One box for everything. It ignores accents and forgives typos.
- **Offline.** After the first visit it works without internet, and it can be installed as an app.

## Pictures and music from your game

The wiki brings its own icons and illustrations. The game's art is never in this repository: on the
**Import game** page you choose the `.bin` of your own disc (*Harvest Moon: Back to Nature*, USA,
SLUS-01115) and the wiki extracts the portraits, item icons, item descriptions, town maps and the 36 songs right
there in the browser. They are stored on your device (IndexedDB) and nothing is sent anywhere.

You can also add your own screenshots of the buildings on the same page.

## Running it

You need [Node.js](https://nodejs.org) 20 or newer.

**On Windows:** double-click `abrir-wiki.bat`. It builds the wiki when needed and opens it in the browser;
to quit, close the black window. The first time takes longer and needs internet.

From a terminal:

```
npm install
npm run dev
```

Then open http://localhost:4321.

- `npm run build` makes the final site in `dist/`, and `npm run preview` shows it.
- **GitHub Pages:** build with `SITE_BASE=/HMBTN-Wiki npm run build` (the repository's name) and
  publish `dist/`.
- **Android app:** the *APK* workflow (`.github/workflows/apk.yml`) builds it on GitHub when started by
  hand, under *Actions*. It needs Node 24. Locally: `npm run apk`, then open `android/` in Android Studio.

## Where things are

| Path | What |
|---|---|
| `src/data/` | All the content: people, events, festivals, crops, berries, fish, items, recipes, tips. To fix or add something, edit it here. |
| `src/i18n/` | The interface's texts in the three languages. |
| `src/pages/[lang]/` | The pages. |
| `src/lib/save.js` | The memory card reader and writer. |
| `src/lib/disc.js` | The importer that reads your disc in the browser. |
| `src/lib/song.js` | The player that recreates the PlayStation's sound. |
| `src/lib/search-client.js` | The search (MiniSearch). |
| `public/icones/`, `public/ilustracoes/` | The wiki's own icons and illustrations. |
| `ferramentas/` | Python tools used to study the disc. |
| `scripts/` | Build helpers (offline mode, catalogue) and the one that opens the wiki on Windows. |

## Legal

A fan project, not affiliated with Natsume, Marvelous or Sony. *Harvest Moon: Back to Nature* and its
art belong to their owners. You need your own copy of the game to see its pictures and hear its music in the wiki.

## Credits

- Facts gathered from the [Ranch Story Wiki](https://wiki.ranchstory.farm/index.php/Harvest_Moon:_Back_to_Nature)
  and [Almar's Guides](https://almarsguides.com/retro/walkthroughs/ps1/games/harvestmoonbacktonature/),
  with the texts written anew. Events and myths each name
  their source. Prices, gift tastes and animal timings are read from the game itself.
- [HMBTN-ReFarmed-3DS](https://github.com/Nerqs/HMBTN-ReFarmed-3ds), the 3DS port this wiki grew next to:
  the disc reader and the save format come from studying it.
- Portuguese item names from the [Portuguese translation](https://github.com/GabriPires/traducao-hm-btn-ptbr) by GabriPires.
- Icons and illustrations made for this project.
- Built with [Astro](https://astro.build), [MiniSearch](https://lucaong.github.io/minisearch/) and
  [Capacitor](https://capacitorjs.com).
