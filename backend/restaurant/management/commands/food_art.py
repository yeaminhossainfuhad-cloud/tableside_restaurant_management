"""Small SVG illustrations used by seed_demo so the menu has pictures out of the box."""

W, H = 400, 300


def _wrap(bg, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
            f'<rect width="{W}" height="{H}" fill="{bg}"/>{body}</svg>')


def burger(bg, accent):
    seeds = "".join(f'<ellipse cx="{x}" cy="{y}" rx="5" ry="2.6" fill="#f6e3b4" transform="rotate(-20 {x} {y})"/>'
                    for x, y in [(150, 105), (185, 92), (225, 90), (262, 105), (205, 112), (170, 120), (245, 120)])
    return _wrap(bg, f'''
<ellipse cx="200" cy="262" rx="130" ry="14" fill="#000" opacity=".12"/>
<path d="M95 215h210a10 10 0 0 1 10 10v6a22 22 0 0 1-22 22H107a22 22 0 0 1-22-22v-6a10 10 0 0 1 10-10z" fill="#d9953b"/>
<rect x="88" y="190" width="224" height="28" rx="14" fill="#5b3220"/>
<path d="M85 190h230l-18 24-22-14-22 14-22-14-22 14-22-14-22 14-22-14-22 14-22-14z" fill="#f2b632"/>
<path d="M82 178q20-16 40 0t40 0 40 0 40 0 40 0 36 0v14H82z" fill="#6aa84f"/>
<path d="M95 172c0-62 50-92 105-92s105 30 105 92z" fill="{accent}"/>
{seeds}''')


def pizza(bg, accent):
    pep = "".join(f'<circle cx="{x}" cy="{y}" r="13" fill="{accent}"/><circle cx="{x-3}" cy="{y-3}" r="3" fill="#fff" opacity=".25"/>'
                  for x, y in [(160, 120), (220, 105), (250, 160), (190, 175), (140, 190), (215, 225), (170, 235), (260, 215)])
    return _wrap(bg, f'''
<ellipse cx="205" cy="268" rx="130" ry="12" fill="#000" opacity=".12"/>
<circle cx="200" cy="150" r="125" fill="#e0a85a"/>
<circle cx="200" cy="150" r="108" fill="#c8402b"/>
<circle cx="200" cy="150" r="98" fill="#f6d77b"/>
<path d="M200 52v196M102 150h196M131 81l138 138M269 81L131 219" stroke="#e8bd55" stroke-width="3" opacity=".7"/>
{pep}
<path d="M120 130q10-12 22 0t0 18-22-6z" fill="#4f9a4a"/><path d="M250 120q10-12 22 0t0 18-22-6z" fill="#4f9a4a"/>''')


def rice(bg, accent):
    grains = "".join(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="2.4" fill="#fff" transform="rotate({r} {x} {y})"/>'
                     for x, y, r in [(150, 150, 20), (180, 130, -15), (215, 125, 30), (250, 145, -25), (200, 160, 10),
                                      (165, 175, -30), (235, 172, 25), (205, 108, -10), (130, 175, 15), (270, 175, -20)])
    return _wrap(bg, f'''
<ellipse cx="200" cy="268" rx="125" ry="12" fill="#000" opacity=".12"/>
<path d="M200 70c-70 0-105 40-105 85h210c0-45-35-85-105-85z" fill="#f4e7bf"/>
<path d="M200 70c-70 0-105 40-105 85h210c0-45-35-85-105-85z" fill="{accent}" opacity=".22"/>
{grains}
<circle cx="175" cy="118" r="22" fill="{accent}"/><circle cx="228" cy="108" r="19" fill="{accent}"/><rect x="198" y="62" width="10" height="22" rx="4" fill="#3f8f4e"/>
<path d="M70 150h260a8 8 0 0 1 8 9c-8 62-52 100-138 100S70 221 62 159a8 8 0 0 1 8-9z" fill="#2d5f4a"/>
<path d="M82 168h236" stroke="#d99a1c" stroke-width="5"/>''')


def fries(bg, accent):
    sticks = "".join(f'<rect x="{x}" y="{y}" width="17" height="{h}" rx="3" fill="#f2c14e" transform="rotate({r} {x+8} 190)"/>'
                     for x, y, h, r in [(125, 70, 130, -14), (150, 52, 140, -7), (175, 45, 145, -2), (200, 42, 150, 3),
                                         (225, 50, 142, 8), (250, 66, 132, 14)])
    return _wrap(bg, f'''
<ellipse cx="200" cy="270" rx="100" ry="11" fill="#000" opacity=".12"/>
{sticks}
<path d="M110 170h180l-18 100H128z" fill="{accent}"/>
<path d="M110 170h180l-4 24H114z" fill="#fff" opacity=".18"/>
<ellipse cx="200" cy="228" rx="30" ry="22" fill="#fff" opacity=".9"/><circle cx="200" cy="228" r="9" fill="{accent}"/>''')


def drink(bg, accent):
    return _wrap(bg, f'''
<ellipse cx="200" cy="268" rx="85" ry="10" fill="#000" opacity=".12"/>
<rect x="228" y="30" width="9" height="150" rx="4" fill="#d9534f" transform="rotate(12 232 105)"/>
<path d="M130 70h140l-16 190a12 12 0 0 1-12 10h-84a12 12 0 0 1-12-10z" fill="#e8f3f1" opacity=".75"/>
<path d="M136 112h128l-12 148a12 12 0 0 1-12 10h-80a12 12 0 0 1-12-10z" fill="{accent}"/>
<circle cx="175" cy="170" r="7" fill="#fff" opacity=".55"/><circle cx="215" cy="205" r="9" fill="#fff" opacity=".5"/><circle cx="190" cy="238" r="6" fill="#fff" opacity=".55"/>
<circle cx="268" cy="84" r="30" fill="#7cb342"/><circle cx="268" cy="84" r="23" fill="#c5e17a"/>
<path d="M268 84l0-23M268 84l20-11M268 84l20 11M268 84l0 23M268 84l-20 11M268 84l-20-11" stroke="#7cb342" stroke-width="2"/>
<path d="M145 80h110" stroke="#fff" stroke-width="4" opacity=".6"/>''')


def dessert(bg, accent):
    return _wrap(bg, f'''
<ellipse cx="200" cy="268" rx="135" ry="12" fill="#000" opacity=".12"/>
<ellipse cx="200" cy="232" rx="140" ry="28" fill="#fff"/><ellipse cx="200" cy="228" rx="112" ry="20" fill="#eef1ee"/>
<path d="M120 178l38-32h124l-8 32z" fill="#3b1f14"/>
<rect x="120" y="178" width="154" height="46" rx="6" fill="#4a2818"/>
<path d="M120 178h154v12q-22 8-44 0t-44 0-44 0z" fill="#2e170d"/>
<path d="M158 146l-38 32h154l8-32z" fill="#5a3320"/>
<circle cx="200" cy="124" r="36" fill="#fbf2d9"/><circle cx="188" cy="112" r="9" fill="#fff" opacity=".7"/>
<path d="M160 150q40-26 80 0" stroke="{accent}" stroke-width="7" fill="none" stroke-linecap="round"/>
<circle cx="236" cy="84" r="8" fill="#c0392b"/><path d="M236 76q4-12 12-14" stroke="#4f9a4a" stroke-width="3" fill="none"/>''')


ART = {"burger": burger, "pizza": pizza, "rice": rice, "fries": fries, "drink": drink, "dessert": dessert}

# dish name -> (illustration, background, accent)
DISHES = {
    "Classic Beef Burger": ("burger", "#fde9c8", "#c9822c"),
    "Crispy Chicken Burger": ("burger", "#f8e0d4", "#d99a1c"),
    "Margherita": ("pizza", "#e5efdf", "#c8402b"),
    "BBQ Chicken Pizza": ("pizza", "#f6e3d3", "#8a3b22"),
    "Chicken Biryani": ("rice", "#fbefd0", "#d99a1c"),
    "Beef Tehari": ("rice", "#e8efe3", "#b8372b"),
    "Loaded Fries": ("fries", "#e3ecf2", "#b8372b"),
    "Fresh Lime Soda": ("drink", "#e1f0e4", "#9ccc3c"),
    "Mango Lassi": ("drink", "#fdf0d0", "#f5a623"),
    "Chocolate Brownie": ("dessert", "#efe3dc", "#d99a1c"),
}


def svg_for(name):
    kind, bg, accent = DISHES[name]
    return ART[kind](bg, accent).encode("utf-8")
