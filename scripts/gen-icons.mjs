// Gera os ícones PNG do app a partir do SVG.
import sharp from 'sharp';
const src = new URL('../public/icons/icon.svg', import.meta.url);
for (const size of [192, 512]) {
  await sharp(src.pathname).resize(size, size).png().toFile(new URL(`../public/icons/icon-${size}.png`, import.meta.url).pathname);
}
console.log('ícones gerados');
