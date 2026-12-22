// Peças do sistema: letra-tubo, maestro e pauta. Tudo sai daqui, nada é desenhado à mão.
import '../../docs/onda.js';

const n = v => Math.round(v * 10) / 10;

// Cada letra é um tubo de 42 de espessura; só a altura h muda.
const LETRAS = {
  o: [114, h => anel(h)],
  r: [82, h => `M21 0V${h}M21 80V57A36 36 0 0 1 57 21H82`],
  q: [114, h => `${anel(h)}M93 0V${h + 120}`],
  u: [114, h => `M21 0V${h - 57}A36 36 0 0 0 57 ${h - 21}A36 36 0 0 0 93 ${h - 57}M93 0V${h}`],
  e: [114, h => `M21 ${n(h * .53)}H93V57A36 36 0 0 0 57 21A36 36 0 0 0 21 57V${h - 57}A36 36 0 0 0 57 ${h - 21}A36 36 0 0 0 93 ${h - 57}V${n(h * .74)}`],
  s: [114, h => `M93 ${n(h * .3)}V57A36 36 0 0 0 57 21A36 36 0 0 0 21 57V${n(h * .36)}C21 ${n(h * .52)} 93 ${n(h * .48)} 93 ${n(h * .64)}V${h - 57}A36 36 0 0 1 57 ${h - 21}A36 36 0 0 1 21 ${h - 57}V${n(h * .7)}`],
  t: [88, h => `M31 -88V${h - 57}A36 36 0 0 0 67 ${h - 21}H88M0 21H88`],
  a: [114, h => `M21 ${n(h * .28)}V57A36 36 0 0 1 57 21A36 36 0 0 1 93 57V${h}M93 ${n(h * .5)}H57A36 36 0 0 0 21 ${n(h * .5 + 36)}V${h - 57}A36 36 0 0 0 57 ${h - 21}A36 36 0 0 0 93 ${h - 57}`],
  i: [42, h => `M21 0V${h}`],
};
const anel = h => `M21 57A36 36 0 0 1 93 57V${h - 57}A36 36 0 0 1 21 ${h - 57}Z`;

const ENTRE = 18;
export function palavra(texto, h) {
  let x = 0, corpo = '';
  for (const c of texto) {
    const [largura, traco] = LETRAS[c];
    corpo += `<path transform="translate(${x})" d="${traco(h)}"/>`;
    if (c === 'i') corpo += `<circle class="pingo" cx="${x + 21}" cy="-42" r="27"/>`;
    x += largura + ENTRE;
  }
  return { largura: x - ENTRE, svg: `<g class="tubo">${corpo}</g>` };
}

export function logo(h = 210) {
  const p = palavra('orquestraio', h);
  return `<svg class="logo" viewBox="0 -92 ${p.largura} ${h + 214}" role="img" aria-label="Orquestraio">${p.svg}</svg>`;
}

// Pés em (0,0), olhando para a direita. Ponta da batuta em (130,-262).
export function maestro({ x = 0, y = 0, s = 1, pose = 'aponta' } = {}) {
  const frente = {
    aponta: 'M12 -170L62 -150L92 -198',
    segura: 'M12 -170L64 -168L96 -168',
    agradece: 'M12 -170L52 -140L10 -122',
  }[pose];
  const mao = { aponta: [92, -200], segura: [100, -168], agradece: [8, -122] }[pose];
  const batuta = pose === 'aponta' ? '<path class="batuta" d="M86 -188L130 -262"/>' : pose === 'segura' ? '<path class="batuta" d="M100 -160V-246"/>' : '';
  const curva = pose === 'agradece' ? ' class="tronco" transform="rotate(52 0 -98)"' : '';
  return `<g class="maestro" transform="translate(${x} ${y}) scale(${s})">
<path class="casaca" d="M-26 -104L-32 0H-2L0 -78L10 0H42L30 -12L24 -104Z"/>
<g${curva}>${pose === 'agradece' ? '<path class="manga" d="M-20 -168L-66 -150L-52 -108"/>' : '<g class="braco-tras"><path class="manga" d="M-20 -170L-64 -184L-76 -228"/><circle class="pele" cx="-77" cy="-234" r="11"/></g>'}
<path class="casaca" d="M-36 -187H28L26 -94H-8L-70 -24L-44 -112Z"/>
<path class="camisa" d="M28 -187V-112L0 -187Z"/>
<path class="pele" d="M-8 -187V-238H27L43 -212L29 -207V-187Z"/>
<path class="casaca" d="M2 -200L-20 -194L-18 -210L-40 -212L-25 -227L-42 -241L-21 -245L-24 -264L-3 -255L9 -270L20 -255L36 -257L28 -238L6 -234Z"/>
<circle class="olho" cx="20" cy="-222" r="3"/>
<path class="camisa" d="M16 -192L34 -182V-197L16 -186Z"/>
<path class="manga" d="${frente}"/>${batuta}<circle class="pele" cx="${mao[0]}" cy="${mao[1]}" r="11"/></g></g>`;
}

// A pauta do cartaz: nasce na batuta e sai pelo topo da página.
export function onda(c) {
  const faixas = [0, 1, 2, 3].map(i => `<path class="faixa-onda" d="${Onda.faixa(c, i, 0)}"/>`).join('');
  const notas = Array.from({ length: c.notas }, (_, k) => `<g class="nota" transform="${Onda.nota(c, (k + .5) / c.notas * c.fim, (k * 3 + 1) % 4, 0)}">${nota}</g>`).join('');
  return `<g class="onda" data-c='${JSON.stringify(c)}'>${faixas}${notas}</g>`;
}
export const nota = '<path class="haste" d="M12 -4V-46"/><ellipse class="cabeca" rx="15" ry="11" transform="rotate(-22)"/>';
