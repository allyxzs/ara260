// nucleo.ts — ARA 260 Música em Grupo.
// Bandas, corais e ensaios coordenados, tudo local: equilíbrio entre
// naipes, repertório viável com quem realmente ensaia e agenda de
// ensaios com foco sugerido. Sem rede, só biblioteca padrão do Node.

export const VERSAO = "1.0.0";
export const AGENTE = "ara260";
export const PORTA = 2600;

export const NAIPES = ["vozes-agudas", "vozes-graves", "cordas", "sopros", "percussao"] as const;
export type Naipe = (typeof NAIPES)[number];

export const ROTULO_NAIPE: Record<Naipe, string> = {
  "vozes-agudas": "Vozes agudas",
  "vozes-graves": "Vozes graves",
  cordas: "Cordas",
  sopros: "Sopros",
  percussao: "Percussão",
};

export interface Musico {
  nome: string;
  naipe: Naipe;
  instrumento: string;
  presencas: number;
  total_ensaios: number;
}

export interface Musica {
  titulo: string;
  dificuldade: number; // 1 a 5
  naipes_necessarios: Naipe[];
}

export interface Ensaio {
  data: string;
  hora: string;
  local: string;
  foco: string;
}

export interface Entrada {
  grupo: string;
  musicos: Musico[];
  repertorio: Musica[];
  ensaios: Ensaio[];
}

export interface NaipeResumo {
  naipe: Naipe;
  rotulo: string;
  musicos: { nome: string; instrumento: string; presenca: number }[];
  total: number;
  presenca_media: number;
}

export interface MusicaResumo {
  titulo: string;
  dificuldade: number;
  viavel: boolean;
  naipes_faltando: string[];
}

export interface Analise {
  grupo: string;
  total_musicos: number;
  presenca_media: number;
  por_naipe: NaipeResumo[];
  repertorio: MusicaResumo[];
  ensaios: Ensaio[];
  foco_sugerido: string;
  alertas: string[];
}

const RE_SEGREDO =
  /\b(token|senha|password|secret|api[_-]?key)\s*[:=]\s*\S+|\bBearer\s+\S+|\b[A-Fa-f0-9]{24,}\b/gi;

/** Mascara segredos que apareçam na entrada; nunca ecoa por inteiro. */
export function mascarar(texto: string): string {
  return texto.replace(RE_SEGREDO, (m) => {
    const i = m.search(/[=:]/);
    return i >= 0 ? `${m.slice(0, i)}=••••` : "••••";
  });
}

export function presenca(m: Musico): number {
  if (!Number.isInteger(m.presencas) || !Number.isInteger(m.total_ensaios) ||
      m.presencas < 0 || m.total_ensaios < 0 || m.presencas > m.total_ensaios) {
    throw new Error(`presenças inválidas para ${m.nome}`);
  }
  return m.total_ensaios === 0 ? 0 : (m.presencas * 100) / m.total_ensaios;
}

const arredonda1 = (n: number): number => Math.round(n * 10) / 10;

export function analisar(entrada: Entrada): Analise {
  if (!entrada || !Array.isArray(entrada.musicos)) {
    throw new Error("entrada deve ter grupo, musicos[], repertorio[] e ensaios[]");
  }
  const repertorio = entrada.repertorio ?? [];
  const ensaiosEntrada = entrada.ensaios ?? [];
  for (const m of entrada.musicos) {
    if (!NAIPES.includes(m.naipe)) {
      throw new Error(`naipe inválido: ${m.naipe} (use ${NAIPES.join(", ")})`);
    }
    presenca(m); // valida
  }
  const alertas: string[] = [];
  const porNaipe: NaipeResumo[] = NAIPES.map((naipe) => {
    const doNaipe = entrada.musicos
      .filter((m) => m.naipe === naipe)
      .sort((a, b) => presenca(b) - presenca(a) || a.nome.localeCompare(b.nome));
    const media = doNaipe.length
      ? doNaipe.reduce((s, m) => s + presenca(m), 0) / doNaipe.length
      : 0;
    if (doNaipe.length === 1) {
      alertas.push(`naipe ${ROTULO_NAIPE[naipe]} com uma pessoa só — sem reserva se faltar`);
    }
    return {
      naipe,
      rotulo: ROTULO_NAIPE[naipe],
      musicos: doNaipe.map((m) => ({
        nome: mascarar(m.nome),
        instrumento: mascarar(m.instrumento ?? ""),
        presenca: arredonda1(presenca(m)),
      })),
      total: doNaipe.length,
      presenca_media: arredonda1(media),
    };
  }).filter((n) => n.total > 0);

  // Música viável: cada naipe necessário tem 2+ pessoas com presença >= 50%.
  const repertorioResumo: MusicaResumo[] = repertorio.map((musica) => {
    if (!Number.isInteger(musica.dificuldade) || musica.dificuldade < 1 || musica.dificuldade > 5) {
      throw new Error(`dificuldade inválida em "${musica.titulo}" (1 a 5)`);
    }
    const faltando: string[] = [];
    for (const naipe of musica.naipes_necessarios) {
      const aptos = entrada.musicos.filter(
        (m) => m.naipe === naipe && presenca(m) >= 50,
      ).length;
      if (aptos < 2) faltando.push(ROTULO_NAIPE[naipe] ?? naipe);
    }
    const viavel = faltando.length === 0;
    if (!viavel) {
      alertas.push(
        `"${mascarar(musica.titulo)}" ainda não fecha: falta gente assídua em ${faltando.join(", ")}`,
      );
    }
    return { titulo: mascarar(musica.titulo), dificuldade: musica.dificuldade, viavel, naipes_faltando: faltando };
  });

  for (const m of entrada.musicos) {
    if (presenca(m) < 50) {
      alertas.push(`${mascarar(m.nome)} com presença baixa nos ensaios (${arredonda1(presenca(m))}%)`);
    }
  }

  const ensaios = [...ensaiosEntrada]
    .sort((a, b) => a.data.localeCompare(b.data) || a.hora.localeCompare(b.hora))
    .map((e) => ({ data: e.data, hora: e.hora, local: mascarar(e.local), foco: mascarar(e.foco) }));
  if (ensaios.length === 0) alertas.push("nenhum ensaio na agenda");

  const maisFraco = [...porNaipe].sort(
    (a, b) => a.presenca_media - b.presenca_media || a.total - b.total,
  )[0];
  const musicaTravada = repertorioResumo
    .filter((m) => !m.viavel)
    .sort((a, b) => b.dificuldade - a.dificuldade)[0];
  const focoSugerido = musicaTravada
    ? `destravar "${musicaTravada.titulo}" reforçando ${musicaTravada.naipes_faltando.join(", ")}`
    : maisFraco
      ? `reforçar o naipe ${maisFraco.rotulo} (presença média ${maisFraco.presenca_media}%)`
      : "montar o grupo e marcar o primeiro ensaio";

  const total = entrada.musicos.length;
  return {
    grupo: mascarar(entrada.grupo || "Grupo sem nome"),
    total_musicos: total,
    presenca_media: total
      ? arredonda1(entrada.musicos.reduce((s, m) => s + presenca(m), 0) / total)
      : 0,
    por_naipe: porNaipe,
    repertorio: repertorioResumo,
    ensaios,
    foco_sugerido: focoSugerido,
    alertas,
  };
}

/** Demo fictícia fixa (referência 2026-12-16). Nenhum nome real. */
export function demoEntrada(): Entrada {
  const m = (nome: string, naipe: Naipe, instrumento: string, presencas: number): Musico => ({
    nome, naipe, instrumento, presencas, total_ensaios: 10,
  });
  return {
    grupo: "Coral & Banda da Praça (fictício)",
    musicos: [
      m("Ana (fictícia)", "vozes-agudas", "soprano", 10),
      m("Bia (fictícia)", "vozes-agudas", "soprano", 9),
      m("Clara (fictícia)", "vozes-agudas", "contralto", 8),
      m("Davi (fictício)", "vozes-graves", "tenor", 9),
      m("Enzo (fictício)", "vozes-graves", "baixo", 7),
      m("Fafa (fictício)", "cordas", "violão", 10),
      m("Gabi (fictícia)", "cordas", "violino", 8),
      m("Heitor (fictício)", "cordas", "violoncelo", 6),
      m("Iris (fictícia)", "sopros", "flauta", 9),
      m("João (fictício)", "sopros", "clarinete", 4),
      m("Kika (fictícia)", "percussao", "cajón", 10),
      m("Léo (fictício)", "percussao", "pandeiro", 8),
    ],
    repertorio: [
      { titulo: "Canção da Praça (fictícia)", dificuldade: 2,
        naipes_necessarios: ["vozes-agudas", "vozes-graves", "cordas"] },
      { titulo: "Suíte do Rio (fictícia)", dificuldade: 4,
        naipes_necessarios: ["cordas", "sopros", "percussao"] },
      { titulo: "Festa na Vila (fictícia)", dificuldade: 3,
        naipes_necessarios: ["vozes-agudas", "percussao"] },
    ],
    ensaios: [
      { data: "2026-12-19", hora: "19:00", local: "Salão da praça (fictício)", foco: "Suíte do Rio, naipe de sopros" },
      { data: "2026-12-17", hora: "19:00", local: "Salão da praça (fictício)", foco: "Canção da Praça, vozes" },
      { data: "2026-12-21", hora: "16:00", local: "Coreto (fictício)", foco: "ensaio geral aberto" },
    ],
  };
}

export function demo(): Analise {
  return analisar(demoEntrada());
}

export function formatar(a: Analise): string {
  const linhas: string[] = [
    `ARA 260 · Música em Grupo — ${a.grupo}`,
    `${a.total_musicos} músicos · presença média nos ensaios ${a.presenca_media}%`,
    "",
    "Naipes:",
  ];
  for (const naipe of a.por_naipe) {
    linhas.push(`  ${naipe.rotulo} (${naipe.total}, presença média ${naipe.presenca_media}%):`);
    for (const musico of naipe.musicos) {
      linhas.push(`    ${musico.nome} — ${musico.instrumento} · ${musico.presenca}%`);
    }
  }
  linhas.push("", "Repertório:");
  for (const musica of a.repertorio) {
    linhas.push(
      `  "${musica.titulo}" (dificuldade ${musica.dificuldade}/5): ` +
        (musica.viavel ? "viável com o grupo atual" : `falta ${musica.naipes_faltando.join(", ")}`),
    );
  }
  linhas.push("", "Próximos ensaios:");
  for (const e of a.ensaios) {
    linhas.push(`  ${e.data} ${e.hora} — ${e.local} (${e.foco})`);
  }
  linhas.push("", `Foco sugerido: ${a.foco_sugerido}`);
  if (a.alertas.length) {
    linhas.push("", "Alertas:", ...a.alertas.map((alerta) => `  ! ${alerta}`));
  }
  return linhas.join("\n") + "\n";
}
