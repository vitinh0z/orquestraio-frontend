// Geometria da onda, usada pelo gerador (desenho parado) e pela página (movimento).
globalThis.Onda = {
  // Ponto central e direção na posição s (0 = batuta, 1 = fora da página).
  centro(c, s, t) {
    const p = c.pontos, v = Math.min(.9999, Math.max(0, s)) * (p.length - 1), k = Math.floor(v), u = v - k;
    const [a, b, d, e] = [p[Math.max(0, k - 1)], p[k], p[k + 1], p[Math.min(p.length - 1, k + 2)]];
    const eixo = j => .5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3);
    const balanco = Math.sin(s * 11 - t * 1.5) * c.balanco * Math.min(1, s * 2.5);
    return [eixo(0) + balanco, eixo(1) + balanco * .35];
  },
  ponto(c, s, desvio, t) {
    const [x, y] = this.centro(c, s, t), [x1, y1] = this.centro(c, s - .01, t), [x2, y2] = this.centro(c, s + .01, t);
    const m = Math.hypot(x2 - x1, y2 - y1) || 1, l = 8 + (c.largura - 8) * Math.min(1, s * 1.5) ** 1.25;
    return [x - (y2 - y1) / m * desvio * l, y + (x2 - x1) / m * desvio * l];
  },
  // Quatro faixas, uma por provedor.
  faixa(c, i, t) {
    const ida = [], volta = [], n = 44, ini = i / 4 - .5, txt = q => q.map(v => v.toFixed(1)).join(' ');
    for (let k = 0; k <= n; k++) {
      ida.push(txt(this.ponto(c, k / n, ini, t)));
      volta.unshift(txt(this.ponto(c, k / n, ini + .185, t)));
    }
    return `M${ida.join('L')}L${volta.join('L')}Z`;
  },
  nota(c, s, i, t) {
    const [x, y] = this.ponto(c, s, i / 4 - .5 + .0925, t);
    return `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(c.nota * Math.min(1, .15 + s * 2.2, Math.max(0, c.fim - s) * 14)).toFixed(2)})`;
  },
};
