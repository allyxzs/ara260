// main.ts — CLI do ARA 260 Música em Grupo.
import { readFileSync } from "node:fs";
import { PORTA, VERSAO, analisar, demo, formatar, type Entrada } from "./nucleo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir } from "./servidor.ts";

const AJUDA = `ARA 260 · Música em Grupo
Uso:
  ara260 demo                         demo fictícia offline
  ara260 planejar exemplo/banda.json  naipes, repertório e ensaios do seu JSON
  ara260 grafico                      gráfico SVG da demo (stdout, determinístico)
  ara260 serve [--port N]             página em http://127.0.0.1:2600
  ara260 --version
`;

const args = process.argv.slice(2);
const comando = args[0] ?? "";
try {
  if (comando === "" || comando === "-h" || comando === "--help" || comando === "ajuda") {
    process.stdout.write(AJUDA);
  } else if (comando === "--version") {
    console.log(`ara260 ${VERSAO}`);
  } else if (comando === "demo") {
    process.stdout.write(formatar(demo()));
  } else if (comando === "planejar") {
    if (!args[1]) {
      console.error("uso: ara260 planejar <arquivo.json>");
      process.exit(2);
    }
    const entrada = JSON.parse(readFileSync(args[1], "utf-8")) as Entrada;
    process.stdout.write(formatar(analisar(entrada)));
  } else if (comando === "grafico") {
    process.stdout.write(gerarGrafico());
  } else if (comando === "serve") {
    const i = args.indexOf("--port");
    servir(i >= 0 ? Number(args[i + 1]) : PORTA);
  } else {
    console.error(`comando desconhecido: ${comando}\n${AJUDA}`);
    process.exit(2);
  }
} catch (erro) {
  console.error(`erro: ${erro instanceof Error ? erro.message : String(erro)}`);
  process.exit(1);
}
