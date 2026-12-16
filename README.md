# ARA 260 — Música em Grupo

![Demonstração do ARA 260](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo: notas douradas sobre pauta musical preta">

**Bandas, corais e ensaios coordenados — o repertório que o grupo realmente consegue tocar hoje.**

O ARA 260 organiza o seu grupo musical: lê um JSON com músicos,
repertório e ensaios, mostra o **equilíbrio entre naipes** (vozes agudas,
vozes graves, cordas, sopros, percussão), diz quais músicas estão
**viáveis** com quem realmente ensaia e sugere o **foco do próximo
ensaio**. Em TypeScript no Node 22+ (type stripping nativo), zero
dependências: nada sai da sua máquina, e segredos na entrada são
mascarados (`••••`). Grupo e repertório do exemplo são fictícios.

## O que ele faz

- **Naipes com presença** — quem está em cada naipe, instrumento e
  presença nos ensaios; naipe com uma pessoa só vira alerta.
- **Repertório viável** — música fecha quando cada naipe necessário tem
  pelo menos 2 pessoas com presença de 50% ou mais; senão, aponta
  exatamente qual naipe falta reforçar.
- **Agenda de ensaios** ordenada, com local e foco, e **foco sugerido**
  automático (destravar a música travada ou reforçar o naipe mais fraco).
- **Página local** preto/dourado com pauta musical desenhada, cartões por
  naipe, números grandes e pílulas de navegação.

## Demonstração (valores conferidos)

```console
$ ./bin/ara260 demo
ARA 260 · Música em Grupo — Coral & Banda da Praça (fictício)
12 músicos · presença média nos ensaios 81.7%
...
Repertório:
  "Canção da Praça (fictícia)" (dificuldade 2/5): viável com o grupo atual
  "Suíte do Rio (fictícia)" (dificuldade 4/5): falta Sopros
  "Festa na Vila (fictícia)" (dificuldade 3/5): viável com o grupo atual

Foco sugerido: destravar "Suíte do Rio (fictícia)" reforçando Sopros
```

Demo 100% offline, dados fictícios fixos (referência 2026-12-16).

![Interface: pauta dourada, naipes e foco sugerido](assets/print.png)

![Gráfico da demo](assets/grafico.svg)

## Como rodar

Pré-requisito: Node 22.18+. Sem dependências externas.

```bash
./bin/ara260 demo                        # demo fictícia offline
./bin/ara260 planejar exemplo/banda.json # seu grupo (mesmo formato)
./bin/ara260 grafico > assets/grafico.svg
./bin/ara260 serve                       # http://127.0.0.1:2600
./bin/ara260 --version
make check                               # testes + diff do gráfico
```

Formato do JSON: `grupo`, `musicos[]` (`nome`, `naipe`
vozes-agudas/vozes-graves/cordas/sopros/percussao, `instrumento`,
`presencas`, `total_ensaios`), `repertorio[]` (`titulo`, `dificuldade`
1–5, `naipes_necessarios[]`) e `ensaios[]` (`data`, `hora`, `local`,
`foco`). Veja `exemplo/banda.json`.

## API local

- `GET /api/health` → `{"ok":true,"agente":"ara260","porta":2600}`
- `GET /api/demo` → análise da demo em JSON
- `POST /api/planejar` → corpo JSON no formato acima, devolve naipes,
  repertório com viabilidade, ensaios, foco sugerido e alertas

O servidor escuta **somente em 127.0.0.1:2600**. Sem telemetria, sem CDN.

## Testes

```bash
node --test tests/*.test.ts
```

Cobrem naipes/presença, viabilidade do repertório, agenda e alertas,
entradas inválidas, mascaramento, determinismo e o servidor
(health, demo, POST, página e JSON quebrado).

## Privacidade

Tudo roda na sua máquina; nenhum dado do grupo é enviado a serviço
nenhum. A viabilidade é uma regra simples de presença — quem decide o
repertório de verdade é o regente. 🎼

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
