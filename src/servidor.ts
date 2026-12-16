// servidor.ts — página + API JSON do ARA 260, só em 127.0.0.1.
import { createServer, type Server } from "node:http";
import { AGENTE, PORTA, analisar, demo, type Entrada } from "./nucleo.ts";
import { PAGINA } from "./pagina.ts";

export function criarServidor(): Server {
  return createServer((req, res) => {
    const enviarJson = (codigo: number, corpo: unknown): void => {
      res.writeHead(codigo, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(corpo));
    };
    if (req.method === "GET" && req.url === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(PAGINA);
    } else if (req.method === "GET" && req.url === "/api/health") {
      enviarJson(200, { ok: true, agente: AGENTE, porta: PORTA });
    } else if (req.method === "GET" && req.url === "/api/demo") {
      enviarJson(200, demo());
    } else if (req.method === "POST" && req.url === "/api/planejar") {
      const pedacos: Buffer[] = [];
      req.on("data", (p: Buffer) => pedacos.push(p));
      req.on("end", () => {
        try {
          const entrada = JSON.parse(Buffer.concat(pedacos).toString("utf-8")) as Entrada;
          enviarJson(200, analisar(entrada));
        } catch (erro) {
          enviarJson(400, { erro: erro instanceof Error ? erro.message : String(erro) });
        }
      });
    } else {
      enviarJson(404, { erro: "rota não encontrada" });
    }
  });
}

export function servir(porta: number = PORTA): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 260 em http://127.0.0.1:${porta} (Ctrl+C para parar)`);
  });
  return servidor;
}
