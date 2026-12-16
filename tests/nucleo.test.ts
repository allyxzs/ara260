import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, demo, demoEntrada, formatar, mascarar } from "../src/nucleo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("naipes da demo e presença média", () => {
  const a = demo();
  assert.equal(a.total_musicos, 12);
  assert.equal(a.por_naipe.length, 5);
  assert.equal(a.presenca_media, 81.7);
  const sopros = a.por_naipe.find((n) => n.naipe === "sopros");
  assert.equal(sopros?.presenca_media, 65);
});

test("repertório viável exige 2 assíduos por naipe", () => {
  const a = demo();
  const porTitulo = new Map(a.repertorio.map((m) => [m.titulo, m]));
  assert.equal(porTitulo.get("Canção da Praça (fictícia)")?.viavel, true);
  // sopros só tem 1 assíduo (João está em 40%) -> Suíte do Rio trava
  const suite = porTitulo.get("Suíte do Rio (fictícia)");
  assert.equal(suite?.viavel, false);
  assert.deepEqual(suite?.naipes_faltando, ["Sopros"]);
  assert.match(a.foco_sugerido, /Suíte do Rio/);
});

test("ensaios ordenados e alertas", () => {
  const a = demo();
  assert.equal(a.ensaios[0].data, "2026-12-17");
  assert.ok(a.alertas.some((x) => x.includes("João")));
});

test("naipe inválido e dificuldade inválida dão erro", () => {
  const entrada = demoEntrada();
  entrada.musicos[0] = { ...entrada.musicos[0], naipe: "metais" as never };
  assert.throws(() => analisar(entrada), /naipe inválido/);
  const outra = demoEntrada();
  outra.repertorio[0] = { ...outra.repertorio[0], dificuldade: 9 };
  assert.throws(() => analisar(outra), /dificuldade inválida/);
});

test("mascaramento de segredo", () => {
  assert.ok(!mascarar("token=abc123segredo").includes("abc123segredo"));
  assert.ok(mascarar("Bearer abcdefghij").includes("••••"));
});

test("demo e gráfico determinísticos", () => {
  assert.equal(formatar(demo()), formatar(demo()));
  assert.equal(gerarGrafico(), gerarGrafico());
  assert.match(gerarGrafico(), /Vozes agudas/);
});
