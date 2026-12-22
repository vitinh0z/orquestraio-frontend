# orquestraio-frontend

Landing page do Orquestraio, publicada pelo GitHub Pages em `orquestraio.com` a partir da pasta `docs/`.
É HTML, CSS e JavaScript estáticos: o que está em `docs/` vai ao ar como está.

A documentação técnica fica em outro repositório: `orquestraio-docs` (`docs.orquestraio.com`).

## Estrutura

| Caminho | O que é |
|---|---|
| `docs/index.html`, `docs/sistema.html` | A landing e o guia do sistema visual. **Gerados**: não edite à mão |
| `docs/estilo.css` | Tokens e estilos |
| `docs/cena.js`, `docs/onda.js` | Onda do topo, disparo dos clipes e controles |
| `docs/filme/` | Os quatro clipes da história do pedido 1045, nos formatos `largo` e `alto`, e as poses finais. **Gerados** |
| `docs/cartaz.jpg`, `docs/favicon.svg` | Imagem de compartilhamento e ícone |
| `docs/CNAME` | Domínio do GitHub Pages |
| `tools/landing/` | Geradores das páginas e dos clipes |

## Rodar localmente

```sh
cd docs
python -m http.server 8000
```

Abra `http://localhost:8000`.

## Mudar textos ou desenhos

Edite `tools/landing/gerar.mjs` (textos e seções), `telas.mjs` (telas do painel) ou `formas.mjs` (letreiro e maestro) e rode, com Node 20 ou mais novo:

```sh
node tools/landing/gerar.mjs
```

## Mudar os clipes

As cenas ficam em `tools/landing/quadro.mjs`. Para gerar de novo, é preciso ter Chrome, `ffmpeg` e `puppeteer-core`:

```sh
PUPPETEER=<pasta do puppeteer-core> node tools/landing/render.mjs <pasta temporária>
```

Com "reduzir movimento" ativado no sistema ou sem JavaScript, a página mostra a pose final de cada clipe.
