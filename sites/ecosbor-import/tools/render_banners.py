"""Render draft Direct image assets. Requires Pillow and a Cyrillic font."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "marketing" / "banners"
OUT.mkdir(parents=True, exist_ok=True)
FONT_DIRS = [Path("C:/Windows/Fonts"), Path("/usr/share/fonts/truetype/dejavu")]


def font(size, bold=False):
    names = ("segoeuib.ttf", "DejaVuSans-Bold.ttf") if bold else ("segoeui.ttf", "DejaVuSans.ttf")
    for folder in FONT_DIRS:
        for name in names:
            path = folder / name
            if path.exists():
                return ImageFont.truetype(str(path), size)
    raise RuntimeError("Install a Cyrillic font and update FONT_DIRS")


def render(filename, lines, caption, ink, accent, paper, symbol):
    im = Image.new("RGB", (1200, 900), paper)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((70, 65, 130, 125), 15, fill=ink)
    d.text((100, 94), "Р", font=font(37, True), fill="white", anchor="mm")
    d.text((148, 94), "Разбор РОП", font=font(31, True), fill=ink, anchor="lm")
    d.line((70, 157, 1130, 157), fill=accent, width=3)
    for i, line in enumerate(lines):
        size = 68
        while d.textlength(line, font=font(size, True)) > 655:
            size -= 2
        d.text((70, 245 + i * 86), line, font=font(size, True), fill=ink)
    d.text((72, 540), caption, font=font(28), fill=ink)
    # A document illustration with generous margins and clear visual hierarchy.
    d.rounded_rectangle((790, 218, 1128, 645), 25, fill=accent)
    d.rounded_rectangle((766, 198, 1104, 625), 25, fill="white", outline=ink, width=4)
    d.rounded_rectangle((800, 236, 916, 250), 7, fill=accent)
    for y, width in [(285, 230), (318, 196), (351, 222)]:
        d.rounded_rectangle((800, y, 800 + width, y + 9), 4, fill="#ccd6d0")
    d.ellipse((842, 397, 1008, 563), fill=ink)
    d.text((925, 477), symbol, font=font(76, True), fill="white", anchor="mm")
    d.line((70, 724, 1130, 724), fill=accent, width=3)
    d.text((72, 765), "Для импортёров", font=font(30, True), fill=ink)
    d.text((72, 811), "Запросить оценку работ", font=font(26), fill=ink)
    im.save(OUT / filename, optimize=True)


if __name__ == "__main__":
    render("01-rosprirodnadzor.png", ["Письмо от", "Росприроднадзора?"],
           "Проверка требования и ответа", "#183c34", "#91b5a2", "#f4f3ec", "?")
    render("02-raschet.png", ["Расчёт", "экосбора"],
           "Сверка товаров и упаковки", "#183b50", "#83b1c8", "#eff4f5", "₽")
    render("03-shtraf.png", ["Штраф", "за экосбор?"],
           "Разбор документов и сроков", "#573724", "#cf9c75", "#f7f0e7", "!")
