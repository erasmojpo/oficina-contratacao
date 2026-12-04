// Gera o PDF da apresentação a partir de scripts/pdf/apostila.html.
// Uso: node scripts/pdf/gerar.mjs [saida.pdf]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';

// O playwright está instalado fora do projeto; resolve por require para não depender de node_modules local.
const { chromium } = createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const saida = path.resolve(process.argv[2] || path.join(raiz, 'oficina-contratacao.pdf'));

const TIPOS = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const servidor = createServer(async (req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
  const alvo = path.join(raiz, rel);
  if (!alvo.startsWith(raiz)) { res.writeHead(403).end(); return; }
  try {
    const corpo = await readFile(alvo);
    res.writeHead(200, { 'content-type': TIPOS[path.extname(alvo)] || 'application/octet-stream' }).end(corpo);
  } catch { res.writeHead(404).end('não encontrado'); }
});
await new Promise(r => servidor.listen(8791, '127.0.0.1', r));

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1600, height: 900 } });
const erros = [];
pagina.on('pageerror', e => erros.push(String(e)));
await pagina.goto('http://127.0.0.1:8791/scripts/pdf/apostila.html', { waitUntil: 'networkidle' });
await pagina.waitForFunction(() => document.body.dataset.pronto);

const n = Number(await pagina.evaluate(() => document.body.dataset.pronto));
const transbordo = await pagina.evaluate(() => {
  const fora = [];
  document.querySelectorAll('.pg').forEach((pg, i) => {
    const c = pg.querySelector('.t-corpo');
    if (c && c.scrollHeight > c.clientHeight + 1) fora.push(i + 1);
  });
  return fora;
});

await pagina.pdf({ path: saida, width: '1600px', height: '900px', printBackground: true, pageRanges: `1-${n}` });
await navegador.close();
servidor.close();

console.log('páginas:', n);
console.log('transbordando:', transbordo.length ? transbordo.join(', ') : 'nenhuma');
console.log('erros js:', erros.length ? erros : 'nenhum');
console.log('arquivo:', saida);
