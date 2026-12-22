// Gera docs/index.html e docs/sistema.html. Uso: node tools/landing/gerar.mjs
import { writeFileSync } from 'node:fs';
import { palavra, logo, maestro, onda, nota } from './formas.mjs';
import * as telas from './telas.mjs';

const docs = nome => new URL(`../../docs/${nome}`, import.meta.url);
const PROVEDORES = ['Mercado Pago', 'Stripe', 'PayPal', 'AbacatePay'];
const EMAIL = 'contato@orquestraio.com';
const MAILTO = `mailto:${EMAIL}?subject=Quero%20acompanhar%20o%20Orquestraio&amp;body=${encodeURIComponent('Olá! Quero acompanhar o lançamento do Orquestraio.\n\nNome:\nEmpresa:\nO que vocês vendem:\nComo recebem pagamentos hoje (Mercado Pago, Stripe, PayPal...):\n')}`;
const SITE = 'https://orquestraio.com';
const DOCS = 'https://docs.orquestraio.com';

const pagina = (arquivo, titulo, descricao, corpo) => `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>${titulo}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${descricao}">
<link rel="canonical" href="${SITE}/${arquivo}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:url" content="${SITE}/${arquivo}">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${descricao}">
<meta property="og:image" content="${SITE}/cartaz.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f7a8cb">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="estilo.css"></head><body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${corpo}
<script src="onda.js"></script><script src="cena.js"></script></body></html>`;

const largo = palavra('orquestraio', 270), alto = palavra('orquestraio', 560);
const cenaLarga = `<svg class="so-largo" viewBox="0 0 1440 640" aria-hidden="true">
${onda({ pontos: [[903, 108], [1005, 190], [1140, 154], [1235, -40], [1275, -260], [1225, -490], [1325, -760]], largura: 300, balanco: 16, nota: 1.25, notas: 5, fim: .53 })}
<g transform="translate(86 370) scale(.997)">${largo.svg}</g>${maestro({ x: 769, y: 372 })}</svg>`;
const cenaAlta = `<svg class="so-celular" viewBox="0 0 1240 1350" aria-hidden="true">
${onda({ pontos: [[528, 402], [680, 530], [930, 500], [1120, 270], [1215, -80], [1225, -480], [1270, -950], [1230, -1500]], largura: 300, balanco: 20, nota: 2, notas: 4, fim: .47 })}
<g transform="translate(47 846) scale(.9)">${alto.svg}</g>${maestro({ x: 307, y: 848, s: 1.7 })}</svg>`;

const ecos = [232, 252, 272, 292, 312, 332].map((r, i) => `<circle class="eco${i ? ' apagado' : ''}" cx="350" cy="340" r="${r}"/>`).join('');

const topo = `<header class="topo"><a href="index.html" aria-label="Orquestraio, início">${logo()}</a>
<nav aria-label="Principal"><a href="index.html#filme">Como funciona</a><a href="index.html#painel">Painel</a><a href="index.html#regras">Regras</a><a href="index.html#duvidas">Dúvidas</a></nav>
<a class="botao" href="${MAILTO}">Quero acompanhar</a></header>`;
const rodape = `<footer class="campo garrafa"><div class="pe">${logo()}<nav aria-label="Rodapé"><a href="${DOCS}">Documentação</a><a href="sistema.html">Sistema visual</a><a href="${MAILTO}">${EMAIL}</a></nav></div>
<p class="marcas">© 2026 Orquestraio. Mercado Pago, Stripe, PayPal e AbacatePay são marcas dos seus donos.</p></footer>`;

// Os quatro atos do pedido 1045: nome do clipe, campo, lugar do texto, título, frase e o que se vê.
const ATOS = [
  ['compra', 'latao', 'meio', 'Um cliente paga R$ 90 no PIX', 'É o pedido 1045. A sua regra manda para o Mercado Pago.', 'Uma mão toca em Pagar no celular e a venda salta para fora como uma nota musical.'],
  ['queda', 'rosa', 'baixo', 'O Mercado Pago cai no meio da venda', 'O maestro segura o pedido e confere: nada foi cobrado.', 'A nota para numa linha pontilhada; a placa do Mercado Pago está caída no chão.'],
  ['troca', 'latao', 'baixo direita', 'O AbacatePay assume a mesma venda', 'Só troca porque nada tinha sido cobrado.', 'O maestro aponta e a nota pula para a linha do AbacatePay.'],
  ['pago', 'garrafa', 'meio', 'O cliente paga uma vez só', 'E nem percebe que algo caiu.', 'O celular mostra Pago, uma vez só.'],
];
const ato = ([nome, campo, lugar, titulo, frase, cena], i) => `<section class="ato ${campo} ${lugar}"${i ? '' : ' id="filme"'}>
<video muted playsinline preload="auto" tabindex="-1" aria-label="${cena}" data-nome="${nome}"></video>
<picture><source media="(max-width: 860px)" srcset="filme/${nome}-alto.jpg"><img src="filme/${nome}-largo.jpg" alt="${cena}" width="1920" height="1080"></picture>
<div class="ato-fala"><h2>${titulo}</h2><p class="texto">${frase}</p></div></section>`;

writeFileSync(docs('index.html'), pagina('', 'Orquestraio | Quando um provedor para, a venda continua', 'Ligue sua loja a vários provedores de pagamento. Se um cair, outro assume a cobrança.', `
${topo}
<main id="conteudo">
<section class="palco"><div class="boca">
<div class="fala"><h1>Quando um<br>provedor para,<br>a venda continua</h1><p>Ligue sua loja a vários provedores de pagamento. Se um cair, outro assume a cobrança.</p><a class="botao" href="${MAILTO}">Quero acompanhar</a></div>
<div class="cena">${cenaLarga}${cenaAlta}
<button class="quieto" id="pausa" type="button">Pausar</button></div>
</div></section>

${ATOS.map(ato).join('')}

<section class="pastas" id="painel"><div class="campo garrafa pastas-capa"><h2>Quatro provedores, um painel</h2></div>
<article class="pasta claro" style="--k:0"><div class="pasta-dentro"><div class="pasta-fala"><h3>Vendas</h3><p>Toda venda cai na mesma lista, venha de onde vier.</p></div>${telas.vendas}</div></article>
<article class="pasta rosa" style="--k:1"><div class="pasta-dentro"><div class="pasta-fala"><h3>Pedido</h3><p>Abra uma venda e leia o que aconteceu, segundo a segundo.</p></div>${telas.pedido}</div></article>
<article class="pasta latao" style="--k:2"><div class="pasta-dentro"><div class="pasta-fala"><h3>Regras</h3><p>Escreva quem recebe cada venda e quem entra se ele cair.</p></div>${telas.regras}</div></article>
</section>

<section class="campo garrafa" id="regras"><div class="duas"><div><h2>Você escreve a regra, ele não desafina</h2><p class="texto">Moeda, forma de pagamento e valor decidem quem recebe cada venda no cartão.</p>
<div class="moedas" role="radiogroup" aria-label="Moeda"><label><input type="radio" name="moeda" id="dolar" checked><span>Dólar</span></label><label><input type="radio" name="moeda" id="real"><span>Real</span></label></div>
<output class="valor" id="valor" for="faixa">US$ 30,00</output><input type="range" id="faixa" min="5" max="150" step="5" value="30" aria-label="Valor da venda"><p id="destino" role="status">Vai para a Stripe.</p></div>
<div class="tubos" aria-hidden="true">${PROVEDORES.map((p, i) => `<div${i === 1 ? ' class="soa"' : ''}>${p}</div>`).join('')}</div></div></section>

<section class="campo rosa"><div class="duas bis"><svg class="ecos" viewBox="0 0 700 680" role="img" aria-label="Uma cobrança de R$ 150,00 no centro; cada reenvio vira um eco em volta.">${ecos}<circle class="cheio" cx="350" cy="340" r="212"/><text x="350" y="386">R$ 150</text></svg>
<div><h2>Pedido de bis não cobra de novo</h2><p class="texto">Se o seu sistema repetir o pedido 1042, recebe a resposta que já existe.</p><dl class="conta"><div><dt>Envios</dt><dd id="envios" aria-live="polite">2</dd></div><div><dt>Cobranças</dt><dd>1</dd></div></dl><button class="botao" id="denovo" type="button">Enviar de novo</button></div></div></section>

<section class="campo garrafa"><div class="duas"><div><h2>Seu time ensaia uma integração só</h2><p class="texto">Trocar de provedor depois não mexe no código da loja.</p><a class="botao" href="${DOCS}">Ler a documentação</a></div>
<pre tabindex="0" aria-label="Exemplo de chamada"><code>POST /v1/payments
x-api-key: sua-chave

{
  "idempotencyKey": "pedido-1042",
  "amount": 150.00,
  "currency": "BRL",
  "paymentMethodRequest": { "type": "pix" },
  "customer": { "id": "cliente-123" }
}</code></pre></div></section>

<section class="campo claro" id="duvidas"><div><h2>Antes de abrir a cortina</h2><dl class="duvidas">
<div><dt>Preciso trocar minhas contas?</dt><dd>Não. As contas nos provedores continuam suas.</dd></div>
<div><dt>Quanto custa?</dt><dd>O preço ainda não foi definido. Quem acompanha fica sabendo quando abrir.</dd></div>
<div><dt>Onde ficam minhas chaves?</dt><dd>Criptografadas. Dados sensíveis aparecem mascarados nos registros.</dd></div>
<div><dt>E se não der para saber se cobrou?</dt><dd>A venda não troca de provedor. É assim que ninguém paga duas vezes.</dd></div></dl></div></section>

<section class="campo latao estreia"><div class="duas"><div class="fecho"><h2>Guarde um lugar na estreia</h2><p class="texto">Conte o que você vende e como recebe hoje. Respondemos por e-mail.</p><a class="botao" href="${MAILTO}">Quero acompanhar</a><p>${EMAIL}</p></div>
<svg viewBox="-190 -240 420 240" aria-hidden="true">${maestro({ pose: 'agradece' })}</svg></div></section>
</main>${rodape}`));

const cores = [['garrafa', 'Verde garrafa', 'oklch(30% .068 162)', 'Letra, traço e campo de peso.'], ['rosa', 'Rosa cortina', 'oklch(82% .1 352)', 'Campo de abertura e respiro.'], ['latao', 'Latão', 'oklch(85% .165 90)', 'A venda. Nota, pingo do i e o que está ativo.'], ['claro', 'Papel claro', 'oklch(95.5% .022 352)', 'Leitura: tabela, código e texto sobre verde.']];
const amostra = h => { const p = palavra('raio', h); return `<svg viewBox="0 -92 ${p.largura} ${h + 92}" style="height:${(h + 92) / 16 * .62}rem" aria-hidden="true">${p.svg}</svg>`; };
const estilos = `<style>
.sis { padding-top: 9rem; } .sis h1 { max-width: 14ch; } .sis .texto { margin-top: var(--space-3); max-width: 48ch; }
.cores { display: grid; grid-template-columns: 2fr 2fr 1fr 1.4fr; max-width: none; padding: 0; }
.campo.cores > div { max-width: none; width: 100%; margin: 0; min-height: 24rem; padding: var(--space-3); display: flex; flex-direction: column; justify-content: end; gap: var(--space-1); }
.cores code { font: var(--text-small) var(--font-code); }
.alturas, .poses { display: flex; flex-wrap: wrap; align-items: end; gap: var(--space-5); margin-top: var(--space-5); }
.alturas svg { max-width: 100%; }
.poses figure { flex: 1 1 14rem; margin: 0; } .poses svg { height: 17rem; width: 100%; } .poses figcaption { margin-top: var(--space-3); padding-top: var(--space-2); border-top: var(--traco) solid; }
.pecas { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; margin-block: var(--space-4); }
.tipos p:first-of-type { font: 850 clamp(4rem, 14vw, 13rem)/.9 var(--font-display); margin-block: var(--space-4); }
.estados { width: 100%; margin-top: var(--space-5); } .estados text { font: 700 19px var(--font-body); fill: currentColor; }
@media (max-width: 860px) { .cores { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .cores > div { min-height: 14rem; } .alturas svg { max-height: 16rem; } }
</style>`;

writeFileSync(docs('sistema.html'), pagina('sistema.html', 'Orquestraio | Sistema visual', 'Guia do sistema visual do Orquestraio: cores, letreiro em tubos, pauta de quatro linhas, poses do maestro, tipografia e controles.', `${estilos}
${topo}
<main id="conteudo">
<section class="campo rosa sis"><div><h1>Uma pauta, quatro linhas, um maestro</h1><p class="texto">Cada linha é um provedor. Cada nota é uma venda. O maestro é o Orquestraio. Toda peça nova precisa caber nessa frase.</p></div></section>
<section class="campo cores" aria-label="Cores"><h2 class="sr">Cores</h2>${cores.map(([c, nome, v, uso]) => `<div class="${c}"><h3>${nome}</h3><p>${uso}</p><code>${v}</code></div>`).join('')}</section>
<section class="campo latao"><div><h2>A letra cresce como tubo de órgão</h2><p class="texto">Traço de 42, canto de 36. Só a altura muda: baixa no menu, alta no cartaz, altíssima no celular.</p><div class="alturas">${[210, 340, 560].map(amostra).join('')}</div></div></section>
<section class="campo claro"><div><h2>A linha avisa quando o provedor cai</h2><svg class="estados" viewBox="0 0 1200 200" role="img" aria-label="Linha contínua: no ar. Linha pontilhada: fora do ar.">
<text x="0" y="66">No ar</text><path class="linha" d="M150 60H1200"/><text x="0" y="156">Fora do ar</text><path class="linha muda" d="M150 150H1200"/>
${[260, 480, 700, 920].map(x => `<g transform="translate(${x} 60) scale(1.3)">${nota}</g>`).join('')}</svg></div></section>
<section class="campo rosa"><div><h2>O maestro tem três gestos</h2><div class="poses parado">${[['aponta', 'Aponta', 'Manda a venda para uma linha.'], ['segura', 'Segura', 'Espera a certeza antes de trocar.'], ['agradece', 'Agradece', 'Fecha a página.']].map(([p, t, d]) => `<figure><svg viewBox="-120 -275 270 275" aria-hidden="true">${maestro({ pose: p })}</svg><figcaption><h3>${t}</h3><p>${d}</p></figcaption></figure>`).join('')}</div></div></section>
<section class="campo garrafa tipos"><div><h2>Título apertado, texto folgado</h2><p>R$ 1.045,90</p><p class="texto">Sofia Sans Extra Condensed 850 nos títulos e valores. Sofia Sans 400 a 700 no resto, nunca abaixo de 15 px.</p></div></section>
<section class="campo rosa"><div><h2>Todo controle é um tubo deitado</h2><div class="pecas"><button class="botao" type="button">Ação principal</button><button class="quieto" type="button">Ação discreta</button></div><p class="texto">Sem sombra, sem degradê, sem cartão. A separação vem da troca de cor do campo.</p></div></section>
</main>${rodape}`));
