"""Gera as telas ILUSTRATIVAS do painel (SVG) usadas em docs/index.html, na seção "Veja cada venda por dentro".

Uso, a partir desta pasta:   python gen.py ../../docs/screens
As cores vêm dos tokens da landing (docs/tokens.css), convertidos de oklch para hex em oklch.py.
Se mudar um token de cor, atualize TOK em oklch.py e rode de novo. O painel real ainda não existe.
"""
import os, sys
from oklch import TOK, oklch_hex

OUT = sys.argv[1]
C = {k: oklch_hex(*v) for k, v in TOK.items()}


def mix(h1, h2, t):
    a = [int(h1[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(h2[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02X%02X%02X' % tuple(round(x * (1 - t) + y * t) for x, y in zip(a, b))


TINT = mix(C['COTTON'], C['ACCENT'], 0.18)      # rerouted row / "desviada"
OKTINT = mix(C['COTTON'], C['OK'], 0.12)
ERRTINT = mix(C['COTTON'], C['ERR'], 0.08)
DIM = mix(C['BOARD'], C['BOARDTYPE'], 0.62)


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def tw(s, size, k=0.545):
    return len(s) * size * k


CSS = (
    "@import url('https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&amp;display=swap');"
    "@import url('https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400&amp;display=swap');"
    "text{font-family:'General Sans','Segoe UI',system-ui,sans-serif;fill:%(INK)s}"
    ".m{font-weight:500}.b{font-weight:600}.mut{fill:%(MUTED)s}.err{fill:%(ERR)s}.ok{fill:%(OK)s}.pd{fill:%(PAID)s}"
    ".mono{font-family:'Geist Mono',ui-monospace,Consolas,monospace;font-weight:400}"
    ".inv{fill:%(BOARDTYPE)s}.dim{fill:" + DIM + "}.cot{fill:%(COTTON)s}"
) % C


class Doc:
    def __init__(self, uid, title, desc):
        self.uid, self.title, self.desc, self.o = uid, title, desc, []

    def add(self, s):
        self.o.append(s)

    def rect(self, x, y, w, h, fill='none', rx=0, stroke=None, sw=1):
        st = ' stroke="%s" stroke-width="%s"' % (stroke, sw) if stroke else ''
        self.add('<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s"%s/>' % (x, y, w, h, rx, fill, st))

    def text(self, x, y, s, size=14, cls='', anchor=None, ls=None):
        a = ' text-anchor="%s"' % anchor if anchor else ''
        l = ' letter-spacing="%s"' % ls if ls is not None else ''
        c = ' class="%s"' % cls if cls else ''
        self.add('<text x="%s" y="%s" font-size="%s"%s%s%s>%s</text>' % (x, y, size, c, a, l, esc(s)))

    def raw(self, x, y, markup, size=13, cls=''):
        c = ' class="%s"' % cls if cls else ''
        self.add('<text x="%s" y="%s" font-size="%s"%s>%s</text>' % (x, y, size, c, markup))

    def line(self, x1, y1, x2, y2, stroke, sw=1):
        self.add('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s"/>' % (x1, y1, x2, y2, stroke, sw))

    def circle(self, cx, cy, r, fill, stroke=None, sw=1):
        st = ' stroke="%s" stroke-width="%s"' % (stroke, sw) if stroke else ''
        self.add('<circle cx="%s" cy="%s" r="%s" fill="%s"%s/>' % (cx, cy, r, fill, st))

    def path(self, d, stroke, sw=1.5, fill='none', extra=''):
        self.add('<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"%s/>' % (d, fill, stroke, sw, extra))

    def write(self, name):
        head = (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640" role="img" '
            'aria-labelledby="%(u)s-t %(u)s-d">\n<title id="%(u)s-t">%(t)s</title>\n<desc id="%(u)s-d">%(d)s</desc>\n'
            '<style>%(css)s</style>\n'
        ) % {'u': self.uid, 't': esc(self.title), 'd': esc(self.desc), 'css': CSS}
        with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
            f.write(head + '\n'.join(self.o) + '\n</svg>\n')


def chrome(d, active):
    d.rect(0, 0, 960, 640, C['PAPER'])
    d.rect(0, 0, 960, 56, C['COTTON'])
    d.line(0, 56.5, 960, 56.5, C['RULE'])
    d.path('M9 3v14M9 3H5M9 3h4M15 3v14M15 3h4', C['INK'], 2.5, extra=' transform="translate(28 16)"')
    d.text(62, 34, 'Orquestraio', 16, 'b', ls=-0.4)
    for name, x in (('Vendas', 196), ('Regras', 262), ('Provedores', 328), ('Chaves', 424)):
        on = name == active
        d.text(x, 34, name, 14, 'b' if on else 'm mut')
        if on:
            d.rect(x, 54, round(tw(name, 14)), 2, C['INK'])
    d.text(884, 33, 'Loja Exemplo', 13, 'mut', anchor='end')
    d.circle(910, 28, 14, C['PAPER3'])
    d.text(910, 32, 'LE', 11, 'b', anchor='middle')


def card(d, x, y, w, h):
    d.rect(x, y, w, h, C['COTTON'], 10, C['RULE'])


def status(d, x, y, kind):
    label, col, hollow = {'ok': ('Aprovado', 'ok', False), 'err': ('Recusado', 'err', False), 'wait': ('Pendente', 'mut', True)}[kind]
    fill = {'ok': C['OK'], 'err': C['ERR'], 'wait': C['MUTED']}[kind]
    if hollow:
        d.circle(x + 4, y - 4.5, 3.6, 'none', fill, 1.4)
    else:
        d.circle(x + 4, y - 4.5, 4, fill)
    d.text(x + 16, y, label, 13, 'm ' + col)


def chip(d, x, y, label, sub=None, down=False):
    w = round(tw(label, 13) + 34 + (tw(sub, 12, 0.5) + 8 if sub else 0))
    d.rect(x, y, w, 30, ERRTINT if down else C['COTTON'], 15, C['ERR'] if down else C['RULE'])
    d.circle(x + 16, y + 15, 4, C['ERR'] if down else C['OK'])
    d.text(x + 28, y + 20, label, 13, 'm err' if down else 'm')
    if sub:
        d.text(x + 28 + tw(label, 13) + 8, y + 20, sub, 12, 'err')
    return w


def fade(d, uid, y, h):
    d.add('<defs><linearGradient id="%s-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s" stop-opacity="0"/>'
          '<stop offset="1" stop-color="%s" stop-opacity="1"/></linearGradient></defs>' % (uid, C['PAPER'], C['PAPER']))
    d.add('<rect x="0" y="%s" width="960" height="%s" fill="url(#%s-fade)"/>' % (y, h, uid))


# ------------------------------------------------------------------ 1. Vendas
def vendas():
    d = Doc('vendas', 'Orquestraio: lista de vendas (tela ilustrativa)',
            'Tela ilustrativa do painel: vendas do dia com valor, forma de pagamento, provedor usado e situação. Uma venda aparece desviada do Mercado Pago, que estava fora do ar.')
    chrome(d, 'Vendas')
    d.text(32, 104, 'Vendas', 28, 'b', ls=-0.8)
    d.text(32, 128, 'Hoje, 28 de novembro', 14, 'mut')
    d.rect(748, 84, 180, 38, C['PAPER3'], 11)
    d.rect(752, 88, 58, 30, C['COTTON'], 8, C['RULE'])
    d.text(781, 108, 'Hoje', 13, 'b', anchor='middle')
    d.text(839, 108, '7 dias', 13, 'm mut', anchor='middle')
    d.text(897, 108, '30 dias', 13, 'm mut', anchor='middle')

    stats = (('Recebido hoje', 'R$ 6.280,00', 'em 42 vendas aprovadas', False),
             ('Vendas aprovadas', '42', 'de 44 recebidas hoje', False),
             ('Vendas desviadas', '1', 'Mercado Pago ficou fora do ar', True))
    for i, (lab, val, sub, bad) in enumerate(stats):
        x = 32 + i * 304
        card(d, x, 152, 288, 92)
        d.text(x + 20, 178, lab, 13, 'mut')
        d.text(x + 20, 212, val, 26, 'mono')
        d.text(x + 20, 232, sub, 13, 'err' if bad else 'mut')

    x = 32
    for lab, sub, down in (('Mercado Pago', 'fora do ar', True), ('Stripe', None, False), ('PayPal', None, False), ('AbacatePay', None, False)):
        x += chip(d, x, 262, lab, sub, down) + 10

    card(d, 32, 312, 896, 380)
    cols = (56, 144, 292, 392, 640)
    for cx, lab in zip(cols, ('Pedido', 'Valor', 'Forma', 'Provedor', 'Situação')):
        d.text(cx, 337, lab, 12, 'mut')
    d.text(904, 337, 'Hora', 12, 'mut', anchor='end')
    d.line(33, 352.5, 927, 352.5, C['RULE'])
    rows = (('#1045', 'R$ 90,00', 'PIX', 'AbacatePay', 'ok', '14:32', 'desviada do Mercado Pago'),
            ('#1044', 'US$ 120,00', 'Cartão', 'PayPal', 'ok', '14:28', None),
            ('#1043', 'US$ 30,00', 'Cartão', 'Stripe', 'ok', '14:21', None),
            ('#1042', 'R$ 150,00', 'PIX', 'Mercado Pago', 'ok', '14:02', None),
            ('#1041', 'R$ 59,90', 'Cartão', 'Mercado Pago', 'err', '13:47', None),
            ('#1040', '€ 45,00', 'Cartão', 'Stripe', 'ok', '13:30', None))
    for i, (no, val, how, prov, st, hora, note) in enumerate(rows):
        top = 353 + i * 56
        if note:
            d.rect(33, top, 894, 55, TINT)
        elif i:
            d.line(56, top - 0.5, 904, top - 0.5, C['RULE'])
        mid = top + 33
        d.text(cols[0], mid, no, 13, 'mono mut')
        d.text(cols[1], mid, val, 14, 'mono')
        d.text(cols[2], mid, how, 14)
        if note:
            d.text(cols[3], top + 26, prov, 14, 'b')
            d.text(cols[3], top + 44, note, 12, 'err')
        else:
            d.text(cols[3], mid, prov, 14, 'm')
        status(d, cols[4], mid, st)
        d.text(904, mid, hora, 13, 'mono mut', anchor='end')
    fade(d, 'vendas', 530, 110)
    d.write('vendas.svg')


# ------------------------------------------------------------------ 2. Detalhe
def venda():
    d = Doc('venda', 'Orquestraio: detalhe de uma venda (tela ilustrativa)',
            'Tela ilustrativa do painel: o pedido 1045, passo a passo. O Mercado Pago não respondeu, a venda foi enviada ao AbacatePay e aprovada, e cobrada uma só vez.')
    chrome(d, 'Vendas')
    d.text(32, 92, 'Vendas', 13, 'mut')
    d.text(32 + tw('Vendas', 13) + 8, 92, '/', 13, 'mut')
    d.text(32 + tw('Vendas', 13) + 24, 92, 'Pedido 1045', 13, 'm')
    d.text(32, 134, 'Pedido 1045', 28, 'b', ls=-0.8)
    px = 32 + round(tw('Pedido 1045', 28, 0.5)) + 18
    d.rect(px, 112, 88, 28, OKTINT, 14, C['OK'])
    d.text(px + 44, 131, 'Aprovada', 13, 'b ok', anchor='middle')
    d.rect(px + 98, 112, 90, 28, TINT, 14, C['PAID'])
    d.text(px + 143, 131, 'Desviada', 13, 'b pd', anchor='middle')

    card(d, 32, 162, 568, 458)
    d.text(58, 196, 'O que aconteceu', 16, 'b')
    d.line(33, 214.5, 599, 214.5, C['RULE'])
    ev = (('14:32:01', 'Venda recebida', 'R$ 90,00 por PIX. Chave do pedido: pedido-1045.', 'n'),
          ('14:32:01', 'Provedor escolhido', 'Mercado Pago, pela regra "reais por PIX".', 'n'),
          ('14:32:03', 'Mercado Pago não respondeu', 'Tempo esgotado depois de 2 segundos.', 'e'),
          ('14:32:03', 'Enviada ao AbacatePay', 'Primeiro da lista de reserva.', 'n'),
          ('14:32:04', 'Aprovada', 'AbacatePay confirmou o PIX.', 'o'))
    y0 = 254
    d.line(74, y0, 74, y0 + 4 * 74, C['RULE2'], 2)
    for i, (hora, tit, desc, k) in enumerate(ev):
        y = y0 + i * 74
        col = {'n': C['INK'], 'e': C['ERR'], 'o': C['OK']}[k]
        d.circle(74, y, 7, C['COTTON'], col, 2.5)
        d.circle(74, y, 3, col)
        d.text(98, y + 4, hora, 12, 'mono mut')
        d.text(184, y + 5, tit, 15, 'b err' if k == 'e' else ('b ok' if k == 'o' else 'b'))
        d.text(184, y + 27, desc, 13, 'mut')

    card(d, 624, 162, 304, 232)
    d.text(648, 196, 'Resumo', 16, 'b')
    d.line(625, 214.5, 927, 214.5, C['RULE'])
    rows = (('Valor', 'R$ 90,00', True), ('Forma', 'PIX', False), ('Provedor final', 'AbacatePay', False), ('Envios', '2, cobrada 1 vez', False))
    for i, (lab, val, mono) in enumerate(rows):
        mid = 215 + i * 44 + 28
        if i:
            d.line(648, 215 + i * 44 - 0.5, 904, 215 + i * 44 - 0.5, C['RULE'])
        d.text(648, mid, lab, 13, 'mut')
        d.text(904, mid, val, 14, 'mono' if mono else 'm', anchor='end')

    d.rect(624, 410, 304, 210, C['BOARD'], 10)
    d.text(648, 442, 'Resposta enviada ao seu sistema', 13, 'dim')
    lines = (('201 Created', 'dim'), ('{', 'inv'),
             ('  <tspan class="dim">"status"</tspan><tspan class="inv">: "APPROVED",</tspan>', None),
             ('  <tspan class="dim">"provider"</tspan><tspan class="inv">: "ABACATEPAY",</tspan>', None),
             ('  <tspan class="dim">"amount"</tspan><tspan class="inv">: 90.00</tspan>', None),
             ('}', 'inv'))
    for i, (txt, cls) in enumerate(lines):
        y = 478 + i * 24
        if cls is None:
            d.add('<text x="648" y="%s" font-size="13" class="mono" xml:space="preserve">%s</text>' % (y, txt))
        else:
            d.add('<text x="648" y="%s" font-size="13" class="mono %s" xml:space="preserve">%s</text>' % (y, cls, esc(txt)))
    d.write('venda.svg')


# ------------------------------------------------------------------ 3. Regras
def handle(d, x, mid):
    for dy in (-8, 0, 8):
        d.circle(x, mid + dy, 1.7, C['RULE2'])
        d.circle(x + 6, mid + dy, 1.7, C['RULE2'])


def regras():
    d = Doc('regras', 'Orquestraio: regras de roteamento (tela ilustrativa)',
            'Tela ilustrativa do painel: as regras que escolhem o provedor de cada venda por moeda, forma de pagamento e valor, a ordem de reserva quando um provedor cai e os provedores conectados.')
    chrome(d, 'Regras')
    d.text(32, 104, 'Regras de roteamento', 28, 'b', ls=-0.8)
    d.text(32, 128, 'Escolha para onde cada tipo de venda vai.', 14, 'mut')
    d.rect(800, 84, 128, 40, C['BOARD'], 20)
    d.text(864, 109, 'Nova regra', 14, 'b inv', anchor='middle')

    card(d, 32, 156, 560, 388)
    d.text(56, 188, '4 regras ativas', 14, 'm mut')
    d.line(33, 204.5, 591, 204.5, C['RULE'])
    rules = (('Reais', 'PIX, boleto ou cartão', 'Mercado Pago'),
             ('Cartão abaixo de 50', 'em dólares ou euros', 'Stripe'),
             ('Cartão a partir de 50', 'em dólares ou euros', 'PayPal'),
             ('Qualquer outro caso', 'regra padrão', 'Stripe'))
    for i, (tit, sub, prov) in enumerate(rules):
        top = 205 + i * 84
        mid = top + 42
        if i:
            d.line(56, top - 0.5, 568, top - 0.5, C['RULE'])
        handle(d, 56, mid)
        d.text(86, mid - 2, tit, 15, 'b')
        d.text(86, mid + 20, sub, 13, 'mut')
        d.path('M340 %s H362 M356 %s L362 %s L356 %s' % (mid, mid - 5, mid, mid + 5), C['MUTED'], 1.6)
        d.rect(376, mid - 16, 124, 32, C['PAPER2'], 16, C['RULE'])
        d.circle(392, mid, 4, C['OK'])
        d.text(404, mid + 5, prov, 14, 'm')
        d.rect(522, mid - 11, 38, 22, C['INK'], 11)
        d.circle(549, mid, 8, C['COTTON'])

    card(d, 616, 156, 312, 236)
    d.text(640, 188, 'Se um provedor cair', 15, 'b')
    d.text(640, 210, 'A venda segue pelo próximo da lista.', 13, 'mut')
    d.line(617, 226.5, 927, 226.5, C['RULE'])
    for i, name in enumerate(('AbacatePay', 'Stripe', 'PayPal')):
        top = 227 + i * 54
        mid = top + 27
        if i:
            d.line(640, top - 0.5, 904, top - 0.5, C['RULE'])
        handle(d, 642, mid)
        d.circle(684, mid, 11, C['PAPER3'])
        d.text(684, mid + 4.5, str(i + 1), 12, 'b', anchor='middle')
        d.text(708, mid + 5, name, 15, 'm')
        d.text(904, mid + 4.5, 'no ar', 12, 'mut', anchor='end')
        d.circle(round(904 - tw('no ar', 12, 0.5) - 12), mid, 4, C['OK'])

    card(d, 616, 408, 312, 190)
    d.text(640, 440, 'Provedores conectados', 15, 'b')
    d.line(617, 456.5, 927, 456.5, C['RULE'])
    for i, (name, down) in enumerate((('Mercado Pago', True), ('Stripe', False), ('PayPal', False), ('AbacatePay', False))):
        top = 457 + i * 34
        mid = top + 17
        d.circle(646, mid, 4, C['ERR'] if down else C['OK'])
        d.text(662, mid + 5, name, 13.5, 'm')
        if down:
            d.text(904, mid + 4.5, 'fora do ar', 12, 'err', anchor='end')
            continue
        lab = 'Chave guardada'
        x0 = 904 - tw(lab, 12, 0.5)
        d.add('<g transform="translate(%s %s)" fill="none" stroke="%s" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'
              '<rect x="0" y="5" width="10" height="8" rx="2"/><path d="M2.5 5V3.5a2.5 2.5 0 0 1 5 0V5"/></g>' % (round(x0 - 18), mid - 8, C['MUTED']))
        d.text(904, mid + 4.5, lab, 12, 'mut', anchor='end')
    d.write('regras.svg')


vendas()
venda()
regras()
print('ok', sorted(os.listdir(OUT)))
