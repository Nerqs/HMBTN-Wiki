// Abre a wiki no navegador deste computador: instala e monta só quando precisa. No Windows, use abrir-wiki.bat.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Sempre o mesmo endereço (o padrão do Astro): o diário e o jogo importado ficam guardados por endereço.
const PORT = 4321;
const URL_WIKI = `http://localhost:${PORT}/`;
const root = fileURLToPath(new URL('../', import.meta.url));
const at = (...p) => join(root, ...p);
const windows = process.platform === 'win32';

function stop(msg) { console.error(`\n${msg}`); process.exit(1); }
function run(cmd, args, options = {}) {
  const r = spawnSync(cmd, args, { cwd: root, stdio: 'inherit', ...options });
  if (r.status !== 0) stop('Algo deu errado. As linhas acima dizem o motivo.');
}
/** data da mudança mais recente num arquivo ou pasta */
function newest(path) {
  const s = statSync(path);
  if (!s.isDirectory()) return s.mtimeMs;
  return Math.max(s.mtimeMs, ...readdirSync(path).map((n) => newest(join(path, n))));
}
/** 'wiki' se ela já está aberta, 'other' se outro programa usa a porta, null se está livre */
async function running() {
  try {
    const r = await fetch(`${URL_WIKI}pt/`, { signal: AbortSignal.timeout(5000) });
    return (await r.text()).includes('Wiki Back to Nature') ? 'wiki' : 'other';
  } catch (e) { return e.name === 'TimeoutError' ? 'other' : null; }
}
function openBrowser() {
  if (process.env.NO_BROWSER) return;
  const [cmd, args] = windows ? ['cmd', ['/c', 'start', '', URL_WIKI]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [URL_WIKI]];
  spawn(cmd, args, { stdio: 'ignore' }).on('error', () => {});
}

const now = await running();
if (now === 'wiki') { console.log(`A wiki já está aberta em ${URL_WIKI}`); openBrowser(); process.exit(0); }
if (now === 'other') stop(`Outro programa está usando o endereço ${URL_WIKI}. Feche ele e tente de novo.`);

if (!existsSync(at('node_modules', 'astro'))) {
  console.log('Primeira vez: baixando o que a wiki precisa...');
  run('npm install', [], { shell: true });
}
const astro = at('node_modules', 'astro', 'bin', 'astro.mjs');
const done = at('dist', 'sw.js'); // o último arquivo que o build escreve
const sources = ['src', 'public', 'scripts', 'package.json', 'astro.config.mjs'].map((p) => at(p));
if (!existsSync(done) || Math.max(...sources.map(newest)) > statSync(done).mtimeMs) {
  console.log('Montando a wiki...');
  run(process.execPath, [astro, 'build', '--silent']);
  run(process.execPath, [at('scripts', 'gen-sw.mjs')]);
}

const server = spawn(process.execPath, [astro, 'preview', '--port', String(PORT), '--ignore-lock', '--silent'], { cwd: root, stdio: 'inherit' });
server.on('exit', (code) => process.exit(code ?? 0));
for (let i = 0; i < 60 && (await running()) !== 'wiki'; i++) await new Promise((r) => setTimeout(r, 500));
console.log(`\nWiki aberta em ${URL_WIKI}\nDeixe esta janela aberta enquanto usa a wiki. Para sair, feche a janela.`);
openBrowser();
