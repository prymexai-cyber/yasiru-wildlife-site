"""Stamps Yasiru's watermark (deer logo + Yasirugunasinghe / WILDLIFE PHOTOGRAPHY, assets/img/logo-full-white.png)
bottom-right, the same size and place as on his own exports (about 15% of the width, ~2.4% margin).
Usage: python3 tools/watermark_new.py clean.jpg out.jpg"""
import sys
from PIL import Image
ROOT = __file__.rsplit('/tools/', 1)[0]
def stamp(src, out, width_share=0.151, margin_share=0.024, bottom_share=None):
    im = Image.open(src).convert('RGB'); W, H = im.size
    logo = Image.open(ROOT + '/assets/img/logo-full-white.png').convert('RGBA')
    lw = round(W * width_share); lh = round(logo.height * lw / logo.width)
    logo = logo.resize((lw, lh), Image.LANCZOS)
    m = round(W * margin_share)
    base = im.convert('RGBA'); top = H - lh - m if bottom_share is None else round(H * bottom_share) - lh
    base.alpha_composite(logo, (W - lw - m, top))
    base.convert('RGB').save(out, quality=93, subsampling=0)
if __name__ == '__main__':
    stamp(sys.argv[1], sys.argv[2], bottom_share=float(sys.argv[3]) if len(sys.argv) > 3 else None)
