// Quatro atos. Cada um é uma função do tempo: quadro(ato, formato, t) devolve o SVG daquele instante.
// O último quadro é a pose final: serve de capa e fica na tela quando o ato termina.
import { maestro, nota } from './formas.mjs';

export const FPS = 12, ALTURA = 1080;
export const ATOS = { compra: 3.5, queda: 4.5, troca: 3.5, pago: 2.5 };
export const FORMATOS = {
  largo: { W: 1920, fone: 1180, sai: 960, n0: 520, n1: 1150, m2: [1190, 1.6], m3: [360, 1.8], dir: 1850 },
  alto: { W: 900, fone: 230, sai: 90, n0: 130, n1: 400, m2: [200, 1.6], m3: [220, 1.6], dir: 870 },
};

const V = '#003824', R = '#f7a8cb', L = '#f6c72a', C = '#feeaf2';
const trecho = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const vai = u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
const passa = u => u === 0 ? 0 : u === 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
const quica = u => { const k = 7.5625; return u < 1 / 2.75 ? k * u * u : u < 2 / 2.75 ? k * (u -= 1.5 / 2.75) * u + .75 : u < 2.5 / 2.75 ? k * (u -= 2.25 / 2.75) * u + .9375 : k * (u -= 2.625 / 2.75) * u + .984375; };
const mix = (a, b, u) => a + (b - a) * u;
// Tremor de quem recolocou o papel à mão entre um quadro e outro.
const treme = (t, id, g) => Math.sin(Math.floor(t * 6) * 12.9898 + id * 78.233) * g;

const ret = (x, y, w, h, r, cor) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${cor}"/>`;
const txt = (x, y, s, tam, { cor = V, fim = 'start', corpo = false } = {}) =>
  `<text x="${x}" y="${y}" fill="${cor}" text-anchor="${fim}" style="font:${corpo ? 500 : 850} ${tam}px '${corpo ? 'Sofia Sans' : 'Sofia Sans Extra Condensed'}'">${s}</text>`;
const gira = (graus, x, y, s) => `<g transform="rotate(${graus.toFixed(2)} ${x} ${y})">${s}</g>`;
const venda = (x, y, g = 0, s = 2.6) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g.toFixed(1)}) scale(${s})">${nota}</g>`;
// Celular menor que o campo, com folga em cima e embaixo.
const folga = (x, s) => `<g transform="translate(${x + 220} 540) scale(.86) translate(${-x - 220} -500)">${s}</g>`;
const celular = (x, corpo, t, conteudo) => gira(treme(t, 1, .35), x + 220, 500, ret(x, 70, 440, 860, 64, corpo) + ret(x + 24, 94, 392, 812, 44, C) + conteudo);

function compra(f, t) {
  const x = f.fone, aperta = t > 1.2 && t < 1.5 ? 10 : 0, pago = t >= 1.5;
  const u = vai(trecho(t, .3, 1.2)) - vai(trecho(t, 1.6, 2.5)), v = trecho(t, 1.5, 3.2);
  const mao = `<g transform="translate(${mix(x + 860, x + 340, u)} ${mix(1400, 815, u)})"><path d="M10 34L330 560" stroke="${V}" stroke-width="150"/><path d="M42 86L96 174" stroke="${C}" stroke-width="150"/><circle cx="24" cy="46" r="66" fill="${R}"/><path d="M8 40L-34 -14" stroke="${R}" stroke-width="44" stroke-linecap="round"/></g>`;
  // A nota sobe do botão, passa por cima do celular e cai para fora, rumo ao próximo ato.
  const salta = v > 0 && v < 1 ? venda(mix(x + 220, f.sai, v), 780 - Math.sin(Math.min(1, v * 1.25) * Math.PI * .8) * 700 + v ** 4 * 1050, v * -360) : '';
  return folga(x, celular(x, V, t, txt(x + 64, 196, 'Seu pedido', 46) + txt(x + 64, 342, 'R$ 90', 136) + ret(x + 64, 410, 312, 6, 0, V)
    + txt(x + 64, 506, 'PIX', 56) + txt(x + 64, 568, 'na hora', 36, { corpo: true })
    + ret(x + 54 + aperta, 730 + aperta, 332 - 2 * aperta, 116 - 2 * aperta, 58, pago ? L : R) + txt(x + 220, 806, pago ? 'Enviado' : 'Pagar', 62, { fim: 'middle' })) + mao + salta);
}

const LINHAS = [150, 265, 380, 495], PROV = ['Mercado Pago', 'Stripe', 'PayPal', 'AbacatePay'], LARG = [276, 168, 178, 252];
const linhas = (f, caiu) => LINHAS.map((y, i) => `<path d="M-10 ${y}H${f.W + 10}" stroke="${V}" stroke-width="5"${i === 0 && caiu ? ' stroke-dasharray="5 30"' : ''}/>`).join('');
const placa = (f, i, aceso) => ret(f.dir - LARG[i], LINHAS[i] - 38, LARG[i], 76, 38, aceso ? R : V) + txt(f.dir - LARG[i] / 2, LINHAS[i] + 15, PROV[i], 47, { cor: aceso ? V : C, fim: 'middle' });
const rege = (t, [x, s], pose, amplitude = 0) => gira(Math.sin(t * 5) * amplitude + treme(t, 7, .5), x, ALTURA, maestro({ x, y: ALTURA + 4, s, pose }));

function queda(f, t) {
  const caiu = t >= 1.9, solta = f.dir - LARG[0] + 40;
  const p = trecho(t, 1.9, 2.8), pendulo = p === 0 ? 0 : 74 - 74 * Math.exp(-4 * p) * Math.cos(p * 13);
  const q = trecho(t, 2.8, 3.6), chao = quica(q) * 780;
  const x = t < .7 ? f.n0 : mix(f.n0, f.n1, vai(trecho(t, .7, 1.9))) + (caiu && t < 2.4 ? treme(t * 2, 4, 12) : 0);
  const y = mix(-110, LINHAS[0], quica(trecho(t, 0, .7)));
  return linhas(f, caiu) + [1, 2, 3].map(i => placa(f, i)).join('') + rege(t, f.m2, caiu ? 'segura' : 'aponta', caiu ? 0 : 3)
    + `<g transform="translate(0 ${chao.toFixed(1)})">${gira(mix(pendulo, -7, vai(q)), solta, LINHAS[0], placa(f, 0))}</g>` + venda(x, y);
}

function troca(f, t) {
  const h = trecho(t, .9, 1.6), chega = f.dir - LARG[3] - 90, aceso = t >= 2.7;
  let x = f.n1 + (t < .9 ? treme(t * 2, 4, 6) : 0), y = LINHAS[0], g = 0;
  if (h > 0) { x = mix(f.n1, f.n1 + 60, h); y = mix(LINHAS[0], LINHAS[3], h * h) - Math.sin(h * Math.PI) * 120; g = Math.sin(h * Math.PI) * -26; }
  if (h === 1) x = mix(f.n1 + 60, Math.max(chega, f.n1 + 70), vai(trecho(t, 1.6, 2.7)));
  return linhas(f, true) + [1, 2, 3].map(i => placa(f, i, i === 3 && aceso)).join('') + rege(t, f.m3, t < .8 ? 'segura' : 'aponta', t < .8 || t > 3 ? 0 : 3) + venda(x, y, g);
}

function pago(f, t) {
  const x = f.fone, cai = trecho(t, .1, 1), bate = passa(trecho(t, 1, 1.4));
  const visto = bate ? `<circle cx="${x + 220}" cy="400" r="${(130 * bate).toFixed(1)}" fill="${L}"/>` + (t > 1.25 ? `<path d="M${x + 162} 402L${x + 204} 444L${x + 282} 354" fill="none" stroke="${V}" stroke-width="30"/>` : '') : '';
  return folga(x, celular(x, R, t, visto + (bate ? txt(x + 220, 668, 'Pago', 136, { fim: 'middle' }) + txt(x + 220, 756, 'uma vez só', 40, { fim: 'middle', corpo: true }) : txt(x + 220, 670, 'Pagando', 90, { fim: 'middle' })))
    + (cai < 1 ? venda(x + 220, mix(-280, 400, cai * cai), cai * 180) : ''));
}

const CENAS = { compra: [compra, L, 'latao'], queda: [queda, R, 'rosa'], troca: [troca, L, 'latao'], pago: [pago, V, 'noite'] };
export function quadro(ato, formato, t) {
  const f = FORMATOS[formato], [cena, fundo, classe] = CENAS[ato];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${classe}" viewBox="0 0 ${f.W} ${ALTURA}" width="${f.W}" height="${ALTURA}">${ret(-5, -5, f.W + 10, ALTURA + 10, 0, fundo)}${cena(f, t)}</svg>`;
}
