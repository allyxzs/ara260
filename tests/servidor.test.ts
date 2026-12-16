import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";
import { demoEntrada } from "../src/nucleo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

test("health, demo e página", async () => {
  const health = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(health, { ok: true, agente: "ara260", porta: 2600 });
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.total_musicos, 12);
  const pagina = await (await fetch(`${base}/`)).text();
  assert.match(pagina, /Música em Grupo/);
  assert.match(pagina, /pauta/);
});

test("POST planejar e JSON quebrado", async () => {
  const resp = await fetch(`${base}/api/planejar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(demoEntrada()),
  });
  const analise = await resp.json();
  assert.equal(analise.por_naipe.length, 5);
  const quebrada = await fetch(`${base}/api/planejar`, { method: "POST", body: "{quebrado" });
  assert.equal(quebrada.status, 400);
});
