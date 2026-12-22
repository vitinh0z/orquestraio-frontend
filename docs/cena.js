{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const palco = $('.palco');

  if (palco) {
    // As notas são vendas subindo nas quatro faixas da onda.
    const pausa = $('#pausa');
    const ondas = $$('.onda', palco).map(g => ({
      g, c: JSON.parse(g.dataset.c), faixas: $$('.faixa-onda', g),
      notas: $$('.nota', g).map((el, k, todas) => ({ el, s: (k + .5) / todas.length * JSON.parse(g.dataset.c).fim, faixa: (k * 3 + 1) % 4 })),
    }));
    let parado = calmo.matches, visivel = true, antes = 0, tempo = 0;

    const quadro = agora => {
      const dt = Math.min(.05, (agora - antes) / 1000);
      antes = agora;
      if (visivel && !parado) {
        tempo += dt;
        for (const { g, c, faixas, notas } of ondas) {
          if (!g.getClientRects().length) continue;
          faixas.forEach((f, i) => f.setAttribute('d', Onda.faixa(c, i, tempo)));
          for (const n of notas) {
            n.s = (n.s + dt * .05) % c.fim;
            n.el.setAttribute('transform', Onda.nota(c, n.s, n.faixa, tempo));
          }
        }
      }
      requestAnimationFrame(quadro);
    };
    const mostraPausa = () => { pausa.textContent = parado ? 'Tocar' : 'Pausar'; palco.classList.toggle('parado', parado); };
    pausa.addEventListener('click', () => { parado = !parado; mostraPausa(); });
    const olheiro = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; });
    olheiro.observe(palco);
    mostraPausa();
    requestAnimationFrame(quadro);
  }

  // Cada ato toca uma vez ao aparecer e para na pose final. Sem script ou com menos movimento, fica a capa.
  if (!calmo.matches) {
    const formato = matchMedia('(max-width: 860px)').matches ? 'alto' : 'largo';
    const projetor = new IntersectionObserver(vistos => {
      for (const { target: v, isIntersecting, intersectionRatio: parte } of vistos) {
        if (!isIntersecting) { v.pause(); v.currentTime = 0; }
        else if (parte >= .5 && v.paused && !v.ended) v.play().catch(() => v.parentElement.classList.remove('pronto'));
      }
    }, { threshold: [0, .5] });
    for (const v of $$('.ato video')) {
      v.addEventListener('loadeddata', () => { v.parentElement.classList.add('pronto'); projetor.observe(v); }, { once: true });
      v.src = `filme/${v.dataset.nome}-${formato}.mp4`;
    }
  }

  const faixa = $('#faixa');
  if (faixa) {
    const mostra = () => {
      const real = $('#real').checked, v = +faixa.value;
      const dono = real ? 0 : v < 50 ? 1 : 2;
      $('#valor').textContent = `${real ? 'R$' : 'US$'} ${v},00`;
      $$('.tubos div').forEach((t, i) => t.classList.toggle('soa', i === dono));
      $('#destino').textContent = `Vai para ${['o Mercado Pago', 'a Stripe', 'o PayPal'][dono]}.`;
    };
    [faixa, $('#real'), $('#dolar')].forEach(e => e.addEventListener('input', mostra));
    mostra();
  }

  const denovo = $('#denovo');
  if (denovo) {
    let envios = 2;
    denovo.addEventListener('click', () => {
      $('#envios').textContent = ++envios;
      $$('.ecos .eco').forEach((c, i) => c.classList.toggle('apagado', i >= envios - 1));
    });
  }
}
