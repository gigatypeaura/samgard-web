import subprocess, os, math
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import cairosvg

OUT = "/workspace/org/samgard-logos/round2"
GREEN, CREAM, GOLD, INK = "#2f5d45", "#f3eee4", "#b8893b", "#1f2a24"
_fc = {}
def font(name, axes=None):
    key = (name, tuple(sorted((axes or {}).items())))
    if key not in _fc:
        p = subprocess.check_output(["fc-match", "-f", "%{file}", name]).decode()
        f = TTFont(p)
        if "fvar" in f:
            full = {a.axisTag: a.defaultValue for a in f["fvar"].axes}
            full.update(axes or {})
            f = instantiateVariableFont(f, full)
        _fc[key] = f
    return _fc[key]

def cap_height(f):
    try:
        ch = f["OS/2"].sCapHeight
        if ch: return ch
    except Exception: pass
    gs = f.getGlyphSet(); b = BoundsPen(gs); gs[f.getBestCmap()[ord("H")]].draw(b); return b.bounds[3]

def text_path(txt, fname, cap_px, x, y, tracking=0.0, axes=None, flipA=False):
    """Returns (d, width). cap_px = desired cap height in px. y = baseline. tracking in em of font size."""
    f = font(fname, axes); gs = f.getGlyphSet(); cmap = f.getBestCmap(); hmtx = f["hmtx"]
    ch = cap_height(f); s = cap_px / ch; size = f["head"].unitsPerEm * s
    pen = SVGPathPen(gs); cx = 0; spans = []
    for i, c in enumerate(txt):
        if flipA and c == "A":
            g = cmap[ord("V")]
            gs[g].draw(TransformPen(pen, (s, 0, 0, s, x + cx, y - ch * s)))
        else:
            g = cmap[ord(c)]
            gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x + cx, y)))
        adv = hmtx[g][0] * s
        spans.append((c, x + cx, adv))
        cx += adv + (tracking * size if i < len(txt) - 1 else 0)
    return pen.getCommands(), cx, spans

# ---------------- marks: 100x100 box, P = primary, A = accent ----------------
def m01(P, A):  # Courtyard Gate (refined)
    return (f'<path d="M39 82H24Q14 82 14 72V22Q14 12 24 12H76Q86 12 86 22V72Q86 82 76 82H61" '
            f'fill="none" stroke="{P}" stroke-width="10"/>'
            f'<rect x="34" y="77" width="10" height="17" fill="{P}"/><rect x="56" y="77" width="10" height="17" fill="{P}"/>'
            f'<rect x="42" y="39" width="16" height="16" fill="{A}"/>')

def m02(P, A):  # Growing Yards: nested squares sharing one corner
    return (f'<rect x="14" y="14" width="72" height="72" rx="4" fill="none" stroke="{P}" stroke-width="8"/>'
            f'<path d="M14 40H56Q60 40 60 44V86" fill="none" stroke="{P}" stroke-width="8"/>'
            f'<rect x="14" y="62" width="24" height="24" fill="{A}"/>'
            f'<rect x="14" y="14" width="72" height="72" rx="4" fill="none" stroke="{P}" stroke-width="8"/>')

def m03(P, A):  # Carved S
    return (f'<path d="M73 22H35L27 30V42L35 50H65L73 58V70L65 78H27" fill="none" stroke="{P}" '
            f'stroke-width="13" stroke-linejoin="miter" stroke-linecap="square"/>'
            f'<rect x="80" y="14" width="0" height="0" fill="{A}"/>')

def m04(P, A):  # Two Roofs (together)
    a = "M12 86V44L37 20L62 44V86Z"; b = "M38 86V44L63 20L88 44V86Z"
    return (f'<path d="M38 86V44L50 32.5L62 44V86Z" fill="{A}"/>'
            f'<path d="{a}" fill="none" stroke="{P}" stroke-width="7" stroke-linejoin="round"/>'
            f'<path d="{b}" fill="none" stroke="{P}" stroke-width="7" stroke-linejoin="round"/>')

def m05(P, A):  # Keystone Arch
    cx, cy, r, sw, g = 50, 50, 25, 12, 11  # g = half-angle of keystone (deg)
    ri, ro = r - sw/2, r + sw/2
    def pt(rad, ang):
        a = math.radians(ang); return f"{cx + rad*math.sin(a):.2f} {cy - rad*math.cos(a):.2f}"
    gap = 2.2
    left = f"M{cx-r} 84V{cy}A{r} {r} 0 0 1 {pt(r, -(g+gap))}"
    right = f"M{pt(r, g+gap)}A{r} {r} 0 0 1 {cx+r} {cy}V84"
    key = f"M{pt(ri,-g)}L{pt(ro*1.06,-g-1.5)}L{pt(ro*1.06,g+1.5)}L{pt(ri,g)}Z"
    return (f'<path d="{left}" fill="none" stroke="{P}" stroke-width="{sw}"/>'
            f'<path d="{right}" fill="none" stroke="{P}" stroke-width="{sw}"/>'
            f'<path d="M12 87.5H88" stroke="{P}" stroke-width="7"/>'
            f'<path d="{key}" fill="{A}"/>')

def m06(P, A):  # Sprout Yard
    return (f'<path d="M16 44V84H84V44" fill="none" stroke="{P}" stroke-width="9" stroke-linejoin="round"/>'
            f'<path d="M50 84V50" stroke="{P}" stroke-width="7"/>'
            f'<path d="M50 62Q30 64 22 42Q44 38 50 62Z" fill="{P}"/>'
            f'<path d="M50 52Q52 26 78 20Q80 46 50 52Z" fill="{A}"/>')

def m07(P, A):  # Village Ring
    h = "M-9.5 10V-1.5L0 -11L9.5 -1.5V10Z"
    s = "".join(f'<path d="{h}" fill="{P}" transform="translate(50 50) rotate({k*60}) translate(0 -31)"/>' for k in range(6))
    return s + f'<circle cx="50" cy="50" r="8" fill="{A}"/>'

def m08(P, A):  # SAM Roofline monogram
    cap = 23
    d, w, sp = text_path("SAM", "Jost", cap, 0, 0, tracking=0.03, axes={"wght": 600}, flipA=True)
    x0 = 50 - w / 2; y0 = 50 + cap / 2
    out = ""
    for c, sx, adv in sp:
        dd, _, _ = text_path(c, "Jost", cap, sx + x0, y0, axes={"wght": 600}, flipA=True)
        out += f'<path d="{dd}" fill="{A if c == "A" else P}"/>'
    return f'<rect x="9" y="27" width="82" height="46" rx="7" fill="none" stroke="{P}" stroke-width="6"/>' + out

def lambda_bar(fname, axes, cap, x, y, t=0.33):
    """gold threshold bar inside a flipped-V; drawn under the glyph."""
    f = font(fname, axes); gs = f.getGlyphSet(); g = f.getBestCmap()[ord("V")]
    b = BoundsPen(gs); gs[g].draw(b); xmin, _, xmax, _ = b.bounds
    s = cap / cap_height(f); adv = f["hmtx"][g][0] * s
    W = (xmax - xmin) * s; left = x + xmin * s
    # width at height t (from baseline) of the outer silhouette, apex ~ 18% of W
    outer = W * (1 - t) + 0.18 * W * t
    bw = outer * 0.70; bh = cap * 0.14
    cx = left + W / 2
    return f'<rect x="{cx-bw/2:.2f}" y="{y - cap*t - bh/2:.2f}" width="{bw:.2f}" height="{bh:.2f}" fill="{{A}}"/>'

def m09(P, A):  # Open A (Λ with threshold) — the wordmark's signature letter as icon
    cap = 62; d, w, sp = text_path("A", "Jost", cap, 0, 0, axes={"wght": 600}, flipA=True)
    x0 = 50 - w / 2; y0 = 50 + cap / 2
    d, w, sp = text_path("A", "Jost", cap, x0, y0, axes={"wght": 600}, flipA=True)
    bar = lambda_bar("Jost", {"wght": 600}, cap, x0, y0).replace("{A}", A)
    return bar + f'<path d="{d}" fill="{P}"/>'

def m10(P, A):  # Hearth Shield
    return (f'<path d="M50 9L84 19V48C84 70 69 84 50 92C31 84 16 70 16 48V19Z" fill="none" stroke="{P}" stroke-width="8" stroke-linejoin="round"/>'
            f'<path d="M31 52L50 36L69 52" fill="none" stroke="{P}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>'
            f'<circle cx="50" cy="64" r="6.5" fill="{A}"/>')

OPTIONS = [
    ("01", "courtyard-gate", "Courtyard Gate", m01, ("Jost", {"wght": 500}, 0.16)),
    ("02", "growing-yards", "Growing Yards", m02, ("Manrope", {"wght": 600}, 0.14)),
    ("03", "carved-s", "Carved S", m03, ("Lexend", {"wght": 500}, 0.16)),
    ("04", "two-roofs", "Two Roofs", m04, ("DM Sans", {"wght": 600, "opsz": 24}, 0.12)),
    ("05", "keystone-arch", "Keystone Arch", m05, ("Cinzel", {"wght": 600}, 0.10)),
    ("06", "sprout-yard", "Sprout Yard", m06, ("Fraunces", {"wght": 520, "opsz": 72, "SOFT": 100, "WONK": 0}, 0.06)),
    ("07", "village-ring", "Village Ring", m07, ("Outfit", {"wght": 500}, 0.16)),
    ("08", "sam-roofline", "SAM Roofline", m08, ("Tenor Sans", None, 0.16)),
    ("09", "open-a-wordmark", "Open A Wordmark", m09, ("Jost", {"wght": 500}, 0.10)),
    ("10", "hearth-shield", "Hearth Shield", m10, ("Marcellus", None, 0.14)),
]

def svg(w, h, body, bg=None):
    r = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}">{r}{body}</svg>'

def lockup(opt, P=GREEN, A=GOLD, T=INK, bg=None):
    num, slug, name, mk, (fn, ax, tr) = opt
    cap = 46; H = 220
    if slug == "open-a-wordmark":
        cap = 64
        d, w, sp = text_path("SAMGARD", fn, cap, 50, H / 2 + cap / 2, tracking=tr, axes=ax, flipA=True)
        bars = "".join(lambda_bar(fn, ax, cap, sx, H / 2 + cap / 2).replace("{A}", A) for c, sx, adv in sp if c == "A")
        return svg(w + 100, H, bars + f'<path d="{d}" fill="{T}"/>', bg)
    m = 150; mx = 40; my = (H - m) / 2
    tx = mx + m + 34
    d, w, _ = text_path("SAMGARD", fn, cap, tx, H / 2 + cap / 2, tracking=tr, axes=ax)
    body = f'<g transform="translate({mx} {my}) scale({m/100})">{mk(P, A)}</g><path d="{d}" fill="{T}"/>'
    return svg(tx + w + 46, H, body, bg)

def mark_svg(opt, P=GREEN, A=GOLD, bg=None):
    return svg(100, 100, opt[3](P, A), bg)

def icon_svg(opt):
    return svg(100, 100, f'<rect width="100" height="100" rx="22" fill="{GREEN}"/>'
               f'<g transform="translate(50 50) scale(0.78) translate(-50 -50)">{opt[3](CREAM, GOLD)}</g>')

if __name__ == "__main__":
    for opt in OPTIONS:
        num, slug = opt[0], opt[1]
        base = f"{OUT}/{num}-{slug}"
        files = {
            f"{base}.svg": lockup(opt),
            f"{base}-mark.svg": mark_svg(opt),
            f"{base}-icon.svg": icon_svg(opt),
            f"{base}-reverse.svg": lockup(opt, P=CREAM, A=GOLD, T=CREAM, bg=GREEN),
        }
        for p, s in files.items():
            open(p, "w").write(s)
        cairosvg.svg2png(bytestring=files[f"{base}.svg"].encode(), write_to=f"{base}.png", scale=3, background_color=CREAM)
        cairosvg.svg2png(bytestring=files[f"{base}-icon.svg"].encode(), write_to=f"{base}-icon.png", output_width=512, output_height=512)
    print("ok")
