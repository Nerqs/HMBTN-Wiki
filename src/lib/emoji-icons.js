// Troca os emojis da página pelos ícones em aquarela do Jean (public/icones/*.webp).
// Vale para o texto escrito nas páginas e para o que os scripts põem depois (diário, busca, save).
const ICONS = {
  '📔': 'diario', '📅': 'calendario', '🧑‍🌾': 'pessoas', '🎒': 'itens', '🍳': 'receitas', '🌱': 'plantacoes',
  '🍓': 'power-berries', '🎣': 'pesca', '⚒️': 'ferramentas', '⛏️': 'mina', '🏡': 'fazenda', '💿': 'importar',
  '💾': 'save', '🎉': 'festival', '🎂': 'aniversario', '💗': 'coracao', '🎁': 'presente', '🧚': 'sprites',
  '🐄': 'animais', '📝': 'notas', '🌙': 'dormir', '💰': 'dinheiro', '🔍': 'buscar', '📜': 'dicas',
  '✅': 'verdade', '✔️': 'verdade', '✔': 'verdade', '❌': 'mito', '❔': 'conferir', '❓': 'conferir', '⚠️': 'aviso', '⚠': 'aviso',
  '📍': 'local', '🐟': 'peixe', '🏠': 'cidade', '🏘️': 'cidade', '🕵️': 'mitos', '💡': 'dica', '🔒': 'fechado',
  '💕': 'namoro', '✨': 'hoje', '🧰': 'bau', '🍽️': 'prato', '🥘': 'prato', '🤝': 'amizade', '🛒': 'loja',
  '🗺️': 'mapa', '🔪': 'utensilios', '🔨': 'construcao', '📷': 'capturas', '📲': 'instalar', '📖': 'livro',
  '📋': 'resumo', '📆': 'mudar-data', '💬': 'conversa', '💌': 'carta', '🏆': 'trofeu', '🌾': 'logo',
  '⬇️': 'baixar', '⚙️': 'maquinas', '⚔️': 'rival', '⏰': 'lembretes', '⬅️': 'voltar', '🗑️': 'remover',
  '✏️': 'editar', '⭐': 'favorito', '💒': 'casamento', '🫐': 'mystic',
  '🥚': 'ovo', '🐤': 'pintinho', '🐮': 'bezerro', '🐑': 'ovelha', '🐏': 'cordeiro', // não há emoji de cordeiro
  '🖤': 'heart-black', '💜': 'heart-purple', '💙': 'heart-blue', '💚': 'heart-green', '💛': 'heart-yellow', '🧡': 'heart-orange', '❤️': 'heart-red',
};
const COLORS = ['black', 'purple', 'blue', 'green', 'yellow', 'orange', 'red'];
const keys = Object.keys(ICONS).sort((a, b) => b.length - a.length).map((k) => k.replace(/\uFE0F/g, ''));
const RX = new RegExp(`(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\uFE0F?').join('|')})`, 'u');
const RXG = new RegExp(RX.source, 'gu');
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SELECT', 'TITLE', 'NOSCRIPT']);

export function iconsInit(base) {
  const img = (name, cls = '') => {
    const i = document.createElement('img');
    i.className = `ico-img ico-inline ${cls}`; i.src = `${base}icones/${name}.webp`; i.alt = ''; i.setAttribute('aria-hidden', 'true'); i.decoding = 'async';
    return i;
  };
  const nameOf = (e) => ICONS[e] || ICONS[e + '\uFE0F'] || ICONS[e.replace(/\uFE0F/g, '')];
  const heartOf = (el) => { const m = el && el.className && String(el.className).match(/\b(?:h|hb)-(black|purple|blue|green|yellow|orange|red)\b/); return m ? m[1] : null; };

  function swapText(t) {
    const p = t.parentElement;
    if (!p || SKIP.has(p.tagName) || p.closest('[data-no-icons]')) return;
    const s = t.nodeValue;
    // corações coloridos (♥ com a classe da cor)
    if (s.includes('♥')) {
      const c = heartOf(p);
      if (c && COLORS.includes(c)) {
        const frag = document.createDocumentFragment();
        s.split('♥').forEach((part, i) => { if (i) frag.append(img(`heart-${c}`, 'ico-heart')); if (part) frag.append(part); });
        t.replaceWith(frag);
        return;
      }
    }
    if (!RX.test(s)) return;
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of s.matchAll(RXG)) {
      const n = nameOf(m[0]);
      if (!n) continue;
      if (m.index > last) frag.append(s.slice(last, m.index));
      frag.append(img(n));
      last = m.index + m[0].length;
    }
    if (last < s.length) frag.append(s.slice(last));
    t.replaceWith(frag);
  }
  function swap(root) {
    if (root.nodeType === 3) return swapText(root);
    if (root.nodeType !== 1 || SKIP.has(root.tagName)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const list = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) if (/[\u2190-\u2BFF\u{1F300}-\u{1FAFF}♥]/u.test(n.nodeValue)) list.push(n);
    list.forEach(swapText);
  }
  swap(document.body);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'characterData') swap(m.target);
      else m.addedNodes.forEach((n) => swap(n));
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
