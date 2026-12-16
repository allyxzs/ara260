// grafico.ts — SVG determinístico: músicos por naipe (demo), preto/dourado.
import { demo, type Analise } from "./nucleo.ts";

const escapar = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function gerarGrafico(analise: Analise = demo()): string {
  const maximo = Math.max(1, ...analise.por_naipe.map((n) => n.total));
  const altura = 100 + analise.por_naipe.length * 52;
  const partes = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${altura}" viewBox="0 0 720 ${altura}" role="img">`,
    `<rect width="720" height="${altura}" fill="#0b0906"/>`,
    `<text x="28" y="42" fill="#f5d67b" font-family="sans-serif" font-size="22" font-weight="bold">ARA 260 · Músicos por naipe (demo)</text>`,
  ];
  analise.por_naipe.forEach((naipe, i) => {
    const y = 68 + i * 52;
    const largura = Math.round((340 * naipe.total) / maximo);
    partes.push(
      `<text x="28" y="${y + 19}" fill="#f7ead0" font-family="sans-serif" font-size="16">${escapar(naipe.rotulo)}</text>`,
      `<rect x="220" y="${y}" width="${largura}" height="26" rx="13" fill="#d4a017"/>`,
      `<text x="${230 + largura}" y="${y + 19}" fill="#f5d67b" font-family="sans-serif" font-size="16">${naipe.total} · ${naipe.presenca_media}%</text>`,
    );
  });
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
