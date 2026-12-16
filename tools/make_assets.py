"""Gera assets/print.png e assets/demo.gif (PIL), espelhando a UI real:
preto/dourado, pauta musical desenhada, naipes e ensaios."""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parents[1]
BG, CARTAO, DOURADO, CLARO, TEXTO, MUTED = ((11, 9, 6), (36, 28, 10), (212, 160, 23),
                                            (245, 214, 123), (247, 234, 208), (201, 180, 138))


def fonte(tamanho, negrito=False):
    caminho = ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if negrito
               else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    try:
        return ImageFont.truetype(caminho, tamanho)
    except OSError:
        return ImageFont.load_default()


NAIPES = [
    ("Vozes agudas · 3 · 90%", "Ana (soprano) · Bia (soprano) · Clara (contralto)"),
    ("Vozes graves · 2 · 80%", "Davi (tenor) · Enzo (baixo)"),
    ("Cordas · 3 · 80%", "Fafa (violão) · Gabi (violino) · Heitor (violoncelo)"),
    ("Sopros · 2 · 65%", "Iris (flauta) · João (clarinete) — reforçar!"),
    ("Percussão · 2 · 90%", "Kika (cajón) · Léo (pandeiro)"),
]


def quadro(notas=6):
    img = Image.new("RGB", (1200, 760), BG)
    d = ImageDraw.Draw(img)
    d.text((48, 36), "ARA 260 · Música em Grupo", font=fonte(38, True), fill=TEXTO)
    d.text((48, 88), "Coral & Banda da Praça (fictício) — bandas, corais e ensaios",
           font=fonte(20), fill=MUTED)
    # pauta desenhada
    d.rounded_rectangle([48, 126, 1152, 256], 24, fill=(28, 21, 6), outline=(122, 92, 16))
    for i in range(5):
        y = 156 + i * 20
        d.line([48, y, 1152, y], fill=DOURADO, width=2)
    for i in range(notas):
        x = 170 + i * 175
        y = 216 - (i % 4) * 20 - (20 if i == 4 else 0)
        d.ellipse([x - 18, y - 13, x + 18, y + 13], fill=CLARO)
        d.line([x + 16, y - 4, x + 16, y - 66], fill=CLARO, width=4)
        d.arc([x + 16, y - 66, x + 48, y - 34], start=270, end=90, fill=CLARO, width=4)
    for i, (valor, rotulo) in enumerate([("12", "músicos"), ("81,7%", "presença média"),
                                         ("2/3", "músicas viáveis")]):
        x = 48 + i * 220
        d.rounded_rectangle([x, 282, x + 200, 384], 24, fill=CARTAO, outline=(92, 70, 12))
        d.text((x + 22, 298), valor, font=fonte(46, True), fill=CLARO)
        d.text((x + 22, 354), rotulo, font=fonte(16), fill=MUTED)
    d.rounded_rectangle([740, 282, 1152, 384], 24, fill=CARTAO, outline=DOURADO)
    d.text((766, 300), "Foco sugerido", font=fonte(20, True), fill=CLARO)
    d.multiline_text((766, 332), "destravar “Suíte do Rio”\nreforçando Sopros",
                     font=fonte(19), fill=TEXTO, spacing=6)
    y = 414
    for titulo, membros in NAIPES:
        d.rectangle([48, y + 4, 52, y + 44], fill=DOURADO)
        d.text((70, y), titulo, font=fonte(21, True), fill=CLARO)
        d.text((70, y + 28), membros, font=fonte(17), fill=MUTED)
        y += 62
    d.text((48, 726), "Ensaios: 17/12 vozes · 19/12 sopros · 21/12 geral no coreto",
           font=fonte(18), fill=TEXTO)
    return img


def main():
    (RAIZ / "assets").mkdir(exist_ok=True)
    quadro().save(RAIZ / "assets" / "print.png")
    quadros = [quadro(n) for n in (1, 3, 5, 6, 6)]
    quadros[0].save(RAIZ / "assets" / "demo.gif", save_all=True,
                    append_images=quadros[1:], duration=700, loop=0)
    print("assets/print.png e assets/demo.gif gerados")


if __name__ == "__main__":
    main()
