import io, subprocess
from PIL import Image, ImageDraw, ImageFont
import cairosvg
from build import OPTIONS, lockup, mark_svg, icon_svg, GREEN, CREAM, GOLD, INK
OUT = "/workspace/org/samgard-logos/round2"
RAT = {
 "01": "Your earlier favorite, tightened: walled yard, open gate, gold hearth at the centre.",
 "02": "Yards nested from one corner: the first plot (gold) grows into ever larger holdings.",
 "03": "A chamfered S cut like a timber stave. Sturdy and Norse in spirit, no borrowed runes.",
 "04": "Two houses overlap and the shared room glows gold: Sam (together) + gard (home).",
 "05": "A gateway held up by a gold keystone: the parent that holds the brands together.",
 "06": "A seed sprouting inside a fenced plot: the incubator for 25+ young ventures.",
 "07": "Six houses around one common fire: many companies, one centre.",
 "08": "SAM monogram in a nameplate frame, its A turned into a gold roof.",
 "09": "Wordmark-led: each A drops its crossbar to become a roof with a gold threshold.",
 "10": "A crest holding a roof and a hearth fire: shelter, endurance, a family seat.",
}
def F(name, size, var=None):
    p = subprocess.check_output(["fc-match", "-f", "%{file}", name]).decode()
    f = ImageFont.truetype(p, size)
    if var:
        try: f.set_variation_by_axes(var)
        except Exception: pass
    return f
def png(svgs, w=None, h=None):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svgs.encode(), output_width=w, output_height=h))).convert("RGBA")
def fit(svgs, maxw, maxh):
    im = png(svgs, w=1000); r = min(maxw / im.width, maxh / im.height)
    return png(svgs, w=int(im.width * r))
def rgb(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))

PAGE = "#fbf9f4"; MUTED = "#6b6a63"
def contact():
    W, CW, CH, M, G = 2400, 1150, 760, 40, 20
    top = 230
    H = top + 5 * (CH + G) + 90
    im = Image.new("RGB", (W, H), PAGE); d = ImageDraw.Draw(im)
    d.text((M + 10, 60), "SAMGARD", font=F("Inter", 34, [24, 700]), fill=GREEN)
    d.text((M + 10, 104), "Logo directions, round 2", font=F("Fraunces", 72, [72, 500, 50, 0]), fill=INK)
    d.text((W - M - 10, 140), "10 options  ·  lockup, app icon, real-size tests", font=F("Inter", 30, [14, 400]), fill=MUTED, anchor="ra")
    for i, opt in enumerate(OPTIONS):
        num, slug, name = opt[:3]
        cx = M + (i % 2) * (CW + G); cy = top + (i // 2) * (CH + G)
        d.rounded_rectangle([cx, cy, cx + CW, cy + CH], 28, fill=CREAM)
        d.text((cx + 44, cy + 36), num, font=F("Inter", 46, [24, 700]), fill=GOLD)
        d.text((cx + 124, cy + 36), name, font=F("Inter", 46, [24, 600]), fill=INK)
        d.text((cx + 44, cy + 104), RAT[num], font=F("Inter", 27, [14, 400]), fill=MUTED)
        lk = fit(lockup(opt), CW - 140, 250)
        im.paste(lk, (cx + (CW - lk.width) // 2, cy + 165 + (250 - lk.height) // 2), lk)
        # bottom strip
        by = cy + 470
        d.line([cx + 44, by - 14, cx + CW - 44, by - 14], fill="#ddd5c5", width=2)
        ic = png(icon_svg(opt), 200, 200); im.paste(ic, (cx + 44, by + 20), ic)
        ic32 = png(icon_svg(opt), 32, 32); im.paste(ic32, (cx + 280, by + 188 - 32), ic32)
        ic16 = png(icon_svg(opt), 16, 16); im.paste(ic16, (cx + 356, by + 188 - 16), ic16)
        cap = F("Inter", 22, [14, 500])
        d.text((cx + 44, by + 230), "app icon", font=cap, fill=MUTED)
        d.text((cx + 280, by + 198), "32px", font=cap, fill=MUTED)
        d.text((cx + 352, by + 198), "16px", font=cap, fill=MUTED)
        rx0, rw, rh = cx + 420, CW - 420 - 44, 200
        d.rounded_rectangle([rx0, by + 20, rx0 + rw, by + 20 + rh], 18, fill=GREEN)
        rv = fit(lockup(opt, P=CREAM, A=GOLD, T=CREAM), rw - 70, rh - 70)
        im.paste(rv, (rx0 + (rw - rv.width) // 2, by + 20 + (rh - rv.height) // 2), rv)
        d.text((rx0, by + 230), "reversed on Samgard green", font=cap, fill=MUTED)
    d.text((M + 10, H - 62), "All marks are hand-built vectors, one colour plus an optional gold accent. Files: /round2/NN-name.svg", font=F("Inter", 24, [14, 400]), fill=MUTED)
    im.save(f"{OUT}/contact-sheet.png", optimize=True)

def small():
    cols, CW, CH, M, G = 2, 1150, 520, 40, 20
    W = 2400; top = 230; H = top + 5 * (CH + G) + 60
    im = Image.new("RGB", (W, H), PAGE); d = ImageDraw.Draw(im)
    d.text((M + 10, 60), "SAMGARD", font=F("Inter", 34, [24, 700]), fill=GREEN)
    d.text((M + 10, 104), "Small-size and reverse test", font=F("Fraunces", 72, [72, 500, 50, 0]), fill=INK)
    d.text((W - M - 10, 140), "96 / 64 / 32 / 16 px at true size, 16px blown up ×6, favicon in a tab", font=F("Inter", 30, [14, 400]), fill=MUTED, anchor="ra")
    cap = F("Inter", 22, [14, 500])
    for i, opt in enumerate(OPTIONS):
        num, slug, name = opt[:3]
        cx = M + (i % 2) * (CW + G); cy = top + (i // 2) * (CH + G)
        d.rounded_rectangle([cx, cy, cx + CW, cy + CH], 28, fill="#ffffff", outline="#e6dfd0", width=2)
        d.text((cx + 44, cy + 30), f"{num}  {name}", font=F("Inter", 40, [24, 600]), fill=INK)
        for r, (bg, P) in enumerate([(CREAM, GREEN), (GREEN, CREAM)]):
            y0 = cy + 100 + r * 205; d.rounded_rectangle([cx + 44, y0, cx + CW - 44, y0 + 185], 18, fill=bg)
            x = cx + 80
            for s in (96, 64, 32, 16):
                m = png(mark_svg(opt, P=P, A=GOLD), s, s); im.paste(m, (x, y0 + 92 - s // 2), m); x += s + 50
            m16 = png(mark_svg(opt, P=P, A=GOLD), 16, 16)
            bg_im = Image.new("RGBA", (16, 16), rgb(bg) + (255,)); bg_im.alpha_composite(m16)
            big = bg_im.resize((96 * 1, 96 * 1), Image.NEAREST); im.paste(big, (x + 20, y0 + 44))
            d.text((x + 20 + 110, y0 + 80), "16px ×6", font=cap, fill=(MUTED if r == 0 else CREAM))
            x2 = x + 260
            fav = png(icon_svg(opt), 16, 16) if r == 0 else None
            if r == 0:
                # browser-tab mock
                d.rounded_rectangle([x2, y0 + 62, cx + CW - 70, y0 + 122], 12, fill="#e9e6df")
                im.paste(fav, (x2 + 18, y0 + 84), fav)
                d.text((x2 + 46, y0 + 78), "Samgard", font=F("Inter", 22, [14, 400]), fill=INK)
            else:
                from build import svg
                alt = svg(100, 100, f'<rect width="100" height="100" rx="22" fill="{CREAM}"/><g transform="translate(50 50) scale(0.78) translate(-50 -50)">{opt[3](GREEN, GOLD)}</g>')
                ic = png(alt, 120, 120); im.paste(ic, (x2 + 8, y0 + 33), ic)
                d.text((x2 + 145, y0 + 80), "alt icon", font=cap, fill=CREAM)
    im.save(f"{OUT}/small-size-sheet.png", optimize=True)

contact(); small(); print("done")
