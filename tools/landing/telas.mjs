// Telas do painel, em HTML. O desenho segue o sistema: campo chapado, tubo e pauta.
const venda = ([n, hora, valor, forma, prov, sit], i) => `<li${i ? '' : ' class="nova"'}><b>${n}</b><span class="hora">${hora}</span><span>${valor}</span><span class="forma">${forma}</span><span>${prov}</span><span class="sit">${sit}</span></li>`;

export const vendas = `<div class="tela" role="img" aria-label="Tela Vendas: lista com o pedido 1045 no topo e a divisão das vendas por provedor">
<div class="tela-topo"><strong>Vendas de hoje</strong><span class="ficha cheia">Todas</span><span class="ficha">PIX</span><span class="ficha">Cartão</span></div>
<div class="tela-corpo dividida"><ul class="lista">${[
  ['1045', '10:42', 'R$ 90,00', 'PIX', 'AbacatePay', 'Pela reserva'],
  ['1044', '10:39', 'US$ 120,00', 'Cartão', 'PayPal', 'Aprovada'],
  ['1043', '10:31', 'US$ 30,00', 'Cartão', 'Stripe', 'Aprovada'],
  ['1042', '10:28', 'R$ 150,00', 'PIX', 'Mercado Pago', 'Aprovada'],
  ['1041', '10:20', 'R$ 60,00', 'PIX', 'Mercado Pago', 'Aprovada'],
].map(venda).join('')}</ul>
<div class="partes"><p>Por provedor</p>${[['Mercado Pago', 2, 100], ['Stripe', 1, 50], ['PayPal', 1, 50], ['AbacatePay', 1, 50]].map(([p, q, l]) => `<div><span>${p}</span><i style="--l:${l}%"></i><b>${q}</b></div>`).join('')}</div></div></div>`;

const passo = (hora, titulo, texto, tipo = '') => `<li class="${tipo}"><span class="hora">${hora}</span><strong>${titulo}</strong><span>${texto}</span></li>`;
export const pedido = `<div class="tela" role="img" aria-label="Tela Pedido 1045: valor, tentativas e a história do pagamento segundo a segundo">
<div class="tela-topo"><strong>Pedido 1045</strong><span class="ficha cheia">Aprovado</span></div>
<div class="tela-corpo dividida"><ol class="historia">${passo('10:42:01', 'Pedido recebido', 'PIX, regra do real')}${passo('10:42:02', 'Mercado Pago fora do ar', 'A cobrança não saiu', 'caiu')}${passo('10:42:02', 'Nada foi cobrado', 'Pode trocar', 'pausa')}${passo('10:42:03', 'AbacatePay aprovou', 'Pela reserva', 'chegou')}</ol>
<dl class="ficha-pedido"><div><dt>Valor</dt><dd>R$ 90</dd></div><div><dt>Tentativas</dt><dd>2</dd></div><div><dt>Cobranças</dt><dd>1</dd></div></dl></div></div>`;

const regra = (se, vai, reserva) => `<li><span>${se}</span><span class="rota"><b class="ficha cheia">${vai}</b><i></i><b class="ficha reserva">${reserva}</b></span></li>`;
export const regras = `<div class="tela" role="img" aria-label="Tela Regras: cada condição aponta um provedor principal e um reserva">
<div class="tela-topo"><strong>Regras</strong><span class="ficha amarela">Nova regra</span></div>
<div class="tela-corpo"><div class="legenda"><span>Quando a venda for</span><span>Vai para, com reserva em</span></div><ul class="regras">${regra('PIX em real', 'Mercado Pago', 'AbacatePay')}${regra('Cartão em dólar, até US$ 50', 'Stripe', 'PayPal')}${regra('Cartão em dólar, acima disso', 'PayPal', 'Stripe')}</ul></div></div>`;
