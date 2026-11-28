# orquestraio-frontend

Landing page do Orquestraio, publicada pelo GitHub Pages em `orquestraio.com` a partir da pasta `docs/`.
É HTML e CSS estáticos, sem etapa de build.

A documentação técnica fica em outro repositório: `orquestraio-docs` (`docs.orquestraio.com`).

## Estrutura

| Caminho | O que é |
|---|---|
| `docs/index.html` | A página inteira |
| `docs/landing.css` | Estilos da landing |
| `docs/tokens.css`, `docs/base.css` | Tokens de design (cores, espaços, tipografia) e estilos-base |
| `docs/felt.svg`, `docs/cotton.svg`, `docs/favicon.svg` | Texturas de fundo e ícone |
| `docs/screens/` | Telas ilustrativas do painel, em SVG |
| `docs/vendor/` | GSAP e ScrollTrigger, usados na animação do mapa. Versão e licença em `docs/vendor/README.md` |
| `docs/CNAME` | Domínio do GitHub Pages |
| `tools/screens/` | Gerador dos SVGs de `docs/screens/` |

## Rodar localmente

```sh
cd docs
python -m http.server 8000
```

Abra `http://localhost:8000`. Sirva por HTTP: as telas de `docs/screens/` são carregadas com `<object>`.

## Telas ilustrativas

O painel do produto ainda não existe, então as telas da seção "Veja cada venda por dentro" são ilustrações.

- Para regerar depois de mudar uma cor: `cd tools/screens && python gen.py ../../docs/screens`.
  As cores vêm de `tools/screens/oklch.py`, convertidas dos tokens de `docs/tokens.css`.
- Quando houver prints reais, troque cada `<object data="screens/...">` por uma `<img>`.

## Animação do mapa

A seção "Três caminhos e um plano B" usa uma timeline do GSAP ligada à rolagem (script no fim de `docs/index.html`).
Em telas estreitas e com "reduzir movimento" ativado no sistema, a página usa a versão estática.
