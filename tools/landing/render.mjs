// Uso, na raiz do projeto: PUPPETEER=<pasta do puppeteer-core> node tools/landing/render.mjs <pasta temporária>
// Gera docs/filme/<ato>-<formato>.mp4 e .jpg (a capa é a pose final).
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { quadro, ATOS, FORMATOS, FPS, ALTURA } from './quadro.mjs';

const pp = createRequire(import.meta.url).resolve(process.env.PUPPETEER || 'puppeteer-core');
const puppeteer = (await import(pathToFileURL(pp).href)).default;
const temp = process.argv[2];
const COR = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
const ffmpeg = (...a) => execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...a]);

// Um navegador por formato: aba em segundo plano não desenha.
async function formato(nome) {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const [p] = await b.pages();
  await p.setViewport({ width: FORMATOS[nome].W, height: ALTURA });
  await p.goto(new URL('./palco.html', import.meta.url).href, { waitUntil: 'networkidle0' });
  await p.evaluate(async () => { await Promise.all([document.fonts.load('850 50px "Sofia Sans Extra Condensed"', 'R$ ã'), document.fonts.load('500 50px "Sofia Sans"', 'R$ ó')]); });
  for (const [ato, dura] of Object.entries(ATOS)) {
    const pasta = `${temp}/${ato}-${nome}`, total = Math.round(dura * FPS);
    mkdirSync(pasta, { recursive: true });
    for (let k = 0; k < total; k++) {
      await p.evaluate(s => { document.body.innerHTML = s; }, quadro(ato, nome, k / FPS));
      await p.screenshot({ path: `${pasta}/${String(k).padStart(3, '0')}.png` });
    }
    const saida = fileURLToPath(new URL(`../../docs/filme/${ato}-${nome}`, import.meta.url));
    ffmpeg('-framerate', String(FPS), '-start_number', '0', '-i', `${pasta}/%03d.png`, '-frames:v', String(total * 2),
      '-vf', 'fps=24,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', ...COR, '-movflags', '+faststart', '-an', `${saida}.mp4`);
    ffmpeg('-i', `${pasta}/${String(total - 1).padStart(3, '0')}.png`, '-q:v', '2', `${saida}.jpg`);
  }
  await b.close();
}
await Promise.all(Object.keys(FORMATOS).map(formato));
console.log('pronto');
