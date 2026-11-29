import { memo, useEffect, useMemo, useState } from "react";
import {
  Atom,
  BookOpen,
  Cpu,
  Droplet,
  Flame,
  FlaskConical,
  Gauge,
  Layers,
  Microscope,
  Pipette,
  Scale,
  X,
} from "lucide-react";

const FILTROS_CATEGORIA = [
  { id: "todos", label: "Todos", total: 10 },
  { id: "formulacao", label: "Formulação", total: 6 },
  { id: "caracterizacao", label: "Caracterização", total: 4 },
];

const REFERENCIAS_MODULOS = [
  {
    id: "compositos",
    nome: "Compósitos e Blendas",
    categoria: "formulacao",
    categoriaLabel: "Formulação",
    icon: Layers,
    normas: ["Balanço de massa e volume", "Regra das Misturas", "Banco local · PubChem"],
    resumo:
      "Conversão bidirecional entre fração mássica (% wt) e fração volumétrica (% vol), cálculo da densidade teórica sem vazios do compósito ou blenda e escalonamento com margem de perda.",
    equacoes: [
      {
        rotulo: "Entrada em % wt",
        expressao: "ρ_c = 1 / Σ(w_i / ρ_i)  ·  v_i = (w_i / ρ_i) / Σ(w_j / ρ_j)",
      },
      {
        rotulo: "Entrada em % vol",
        expressao: "ρ_c = Σ(v_i · ρ_i)  ·  w_i = (v_i · ρ_i) / ρ_c",
      },
      {
        rotulo: "Pesagem com perda",
        expressao: "m_prep = m_alvo · (1 + perda% / 100)  ·  m_i = m_prep · w_i  ·  V_i = m_i / ρ_i",
      },
    ],
    referencias: [
      "Callister, W. D.; Rethwisch, D. G. — Ciência e Engenharia de Materiais: Uma Introdução.",
      "Chawla, K. K. — Composite Materials: Science and Engineering.",
      "PubChem (NCBI) e banco local de reagentes.",
    ],
  },
  {
    id: "polimeros",
    nome: "Polímeros e Resinas",
    categoria: "formulacao",
    categoriaLabel: "Formulação",
    icon: Droplet,
    normas: ["Formulação em phr", "Estequiometria EEW / AHEW", "Correção de pureza"],
    resumo:
      "Balanceamento gravimétrico de sistemas resina, endurecedor e aditivos/cargas expresso em partes por cem de resina (phr), com cálculo opcional por equivalentes epóxi e amina (EEW/AHEW), perda e pureza.",
    equacoes: [
      {
        rotulo: "Modo estequiométrico",
        expressao: "phr_end = (AHEW / EEW) × 100",
      },
      {
        rotulo: "Escala gravimétrica",
        expressao: "Σphr = 100 + phr_end + Σphr_aditivos  ·  m_nom,i = m_prep · (phr_i / Σphr)",
      },
      {
        rotulo: "Pureza e volume",
        expressao: "m_pesar,i = m_nom,i / (pureza% / 100)  ·  V_i = m_pesar,i / ρ_i",
      },
    ],
    referencias: [
      "Ellis, B. — Chemistry and Technology of Epoxy Resins.",
      "Lee, H.; Neville, K. — Handbook of Epoxy Resins.",
      "Callister, W. D.; Rethwisch, D. G. — Ciência e Engenharia de Materiais.",
    ],
  },
  {
    id: "ceramica",
    nome: "Síntese Cerâmica",
    categoria: "formulacao",
    categoriaLabel: "Formulação",
    icon: Flame,
    normas: ["Massas atômicas IUPAC", "Estequiometria de precursores", "Dopagem % mol"],
    resumo:
      "Cálculo estequiométrico de precursores para síntese em estado sólido ou coprecipitação a partir da fórmula química alvo (incluindo estequiometria decimal), com suporte a dopagem substitucional ou aditiva e correção por pureza.",
    equacoes: [
      {
        rotulo: "Massa molar e mols alvo",
        expressao: "MM_alvo = Σ(a_i · M_i)  ·  n_alvo = [m_alvo · (1 + perda% / 100)] / MM_alvo",
      },
      {
        rotulo: "Massa de precursor",
        expressao: "n_prec = (n_alvo · c_alvo) / c_prec  ·  m_pesar = (n_prec · MM_prec) / (pureza% / 100)",
      },
      {
        rotulo: "Dopagem % mol",
        expressao: "Substitucional: Δ = c_orig · (%mol / 100) (reduz hospedeiro)  ·  Aditiva: c_ad = %mol / 100",
      },
    ],
    referencias: [
      "IUPAC — Standard Atomic Weights (118 elementos).",
      "Rahaman, M. N. — Ceramic Processing and Sintering.",
      "West, A. R. — Solid State Chemistry and its Applications.",
    ],
  },
  {
    id: "solucoes",
    nome: "Soluções e Diluições",
    categoria: "formulacao",
    categoriaLabel: "Formulação",
    icon: FlaskConical,
    normas: ["Massas atômicas IUPAC", "Química Analítica Quantitativa", "PubChem"],
    resumo:
      "Preparo de soluções a partir de reagentes sólidos (M, mM, g/L, % m/v e ppm ≈ mg/L em meio aquoso diluído), pipetagem de líquidos concentrados P.A. com correção de título e densidade, e diluições.",
    equacoes: [
      {
        rotulo: "Reagente sólido",
        expressao: "n = M · V_L  ·  m_ativa = n · MM  ·  m_pesar = m_ativa / (pureza% / 100)",
      },
      {
        rotulo: "Líquido concentrado P.A.",
        expressao: "M_estoque = (10 · ρ · %m/m) / MM  ·  V_pipetar = (M_alvo · V_final) / M_estoque",
      },
      {
        rotulo: "Diluição",
        expressao: "C₁ · V₁ = C₂ · V₂  ·  FD = C₁ / C₂  ·  V_solvente = V₂ − V₁",
      },
    ],
    referencias: [
      "Skoog, D. A.; West, D. M.; Holler, F. J.; Crouch, S. R. — Fundamentos de Química Analítica.",
      "Harris, D. C. — Análise Química Quantitativa.",
      "IUPAC — Standard Atomic Weights e PubChem (NCBI).",
    ],
  },
  {
    id: "metais",
    nome: "Metais e Ligas",
    categoria: "formulacao",
    categoriaLabel: "Formulação",
    icon: Cpu,
    normas: ["Massas atômicas IUPAC", "Conversão % at. ↔ % wt.", "Rendimento de fusão"],
    resumo:
      "Conversão bidirecional entre composição atômica (% at.) e mássica (% wt.), cálculo da massa molar média da liga e determinação da carga de pesagem corrigida por pureza e rendimento metálico de fusão.",
    equacoes: [
      {
        rotulo: "% at. → % wt.",
        expressao: "M̄ = Σ(x_i · M_i)  ·  w_i = (x_i · M_i) / M̄",
      },
      {
        rotulo: "% wt. → % at.",
        expressao: "M̄ = 1 / Σ(w_i / M_i)  ·  x_i = (w_i / M_i) / Σ(w_j / M_j)",
      },
      {
        rotulo: "Carga de fusão",
        expressao: "m_pesar,i = (m_nom · w_i) / [(pureza_i% / 100) · (rend_i% / 100)]",
      },
    ],
    referencias: [
      "IUPAC — Standard Atomic Weights (118 elementos).",
      "Callister, W. D.; Rethwisch, D. G. — Ciência e Engenharia de Materiais.",
      "Shackelford, J. F. — Ciência dos Materiais.",
      "Porter, D. A.; Easterling, K. E. — Phase Transformations in Metals and Alloys.",
    ],
  },
  {
    id: "cura_resinas",
    nome: "Cura e Resinas",
    categoria: "formulacao",
    categoriaLabel: "Formulação",
    icon: Pipette,
    normas: ["Razão m/m ↔ v/v", "EEW / AHEW (fator k)", "TDS · Regra das Misturas"],
    resumo:
      "Conversão entre razões de mistura em massa e volume para sistemas bicomponentes (resina/endurecedor), ajuste estequiométrico com fator k (alerta fora de 0,85–1,15) e fração fibra/carga + matriz com decomposição em Parte A e B.",
    equacoes: [
      {
        rotulo: "Estequiometria EEW/AHEW",
        expressao: "phr = (AHEW / EEW) × 100 × k  ·  w_A = 100 / (100 + phr)  ·  w_B = phr / (100 + phr)",
      },
      {
        rotulo: "Mistura A + B",
        expressao: "ρ_mistura = 1 / (w_A / ρ_A + w_B / ρ_B)  ·  razão v/v = 100 : (phr · ρ_A / ρ_B)",
      },
      {
        rotulo: "Fibra/carga + matriz",
        expressao: "ρ_c = 1 / (w_f / ρ_f + w_m / ρ_m) (% wt)  ·  ρ_c = v_f·ρ_f + v_m·ρ_m (% vol, alerta v_f > 70%)",
      },
    ],
    referencias: [
      "Fichas Técnicas (TDS) e literatura de sistemas comerciais de resinas epóxi, poliéster e silicone.",
      "Chawla, K. K. — Composite Materials: Science and Engineering.",
      "Mallick, P. K. — Fiber-Reinforced Composites: Materials, Manufacturing, and Design.",
    ],
  },
  {
    id: "arquimedes",
    nome: "Arquimedes e Porosidade",
    categoria: "caracterizacao",
    categoriaLabel: "Caracterização",
    icon: Scale,
    normas: ["ASTM C20", "ASTM C373", "Kell (1975) · 0–100 °C"],
    resumo:
      "Determinação de densidade aparente (ρ_b), densidade da porção impermeável (ρ_a), absorção de água e porosidade aparente, total e fechada pelo método de imersão (massas seca D, úmida W e submersa S), com densidade da água livre de ar via polinômio de Kell (1975).",
    equacoes: [
      {
        rotulo: "Água (Kell 1975, 0–100 °C)",
        expressao: "ρ_L(T) = (a₀ + a₁T + a₂T² + a₃T³ + a₄T⁴ + a₅T⁵) / (1 + b₁T)  [kg/m³]",
      },
      {
        rotulo: "Volumes e densidades",
        expressao: "V = (W − S) / ρ_L  ·  ρ_b = D / V  ·  ρ_a = D / [(D − S) / ρ_L]  ·  T_ASG = D / (D − S)",
      },
      {
        rotulo: "Porosidade e absorção",
        expressao: "P_A = [(W − D) / (W − S)] × 100%  ·  A = [(W − D) / D] × 100%",
      },
      {
        rotulo: "Com ρ_th opcional",
        expressao: "%DT = (ρ_b / ρ_th) × 100%  ·  P_T = (1 − ρ_b / ρ_th) × 100%  ·  P_F = P_T − P_A",
      },
    ],
    referencias: [
      "ASTM C20 — Standard Test Methods for Apparent Porosity, Water Absorption, Apparent Specific Gravity, and Bulk Density of Burned Refractory Brick and Shapes by Boiling Water.",
      "ASTM C373 — Standard Test Methods for Determination of Water Absorption and Associated Properties by Vacuum Method for Pressed Ceramic Tiles and Glass Tiles and Boil Method for Extruded Ceramic Tiles and Non-tile Fired Ceramic Whiteware Products.",
      "Kell, G. S. (1975) — Density, Thermal Expansivity, and Compressibility of Liquid Water from 0° to 150°C. J. Chem. Eng. Data, 20(1), 97–105.",
    ],
  },
  {
    id: "mecanicos",
    nome: "Ensaios Mecânicos",
    categoria: "caracterizacao",
    categoriaLabel: "Caracterização",
    icon: Gauge,
    normas: ["ASTM E8/E8M", "ASTM E9", "g₀ = 9,80665 m/s²"],
    resumo:
      "Cálculo de tensão e deformação de engenharia e verdadeiras em tração e compressão (seções circular, retangular e tubular), módulo de Young secante no regime elástico linear e conversão bidirecional engenharia ↔ verdadeira sob conservação de volume.",
    equacoes: [
      {
        rotulo: "Engenharia",
        expressao: "σ_eng = F / A₀  ·  e = ΔL / L₀  ·  E = σ_eng / e (alerta secante para e > 2%)",
      },
      {
        rotulo: "Seções A₀",
        expressao: "Circular: π·d² / 4  ·  Retangular: b · h  ·  Tubular: π·(D_ext² − D_int²) / 4",
      },
      {
        rotulo: "Verdadeira (tração)",
        expressao: "ε_verd = ln(1 + e)  ·  σ_verd = σ_eng · (1 + e)  ·  A = A₀ / (1 + e)",
      },
      {
        rotulo: "Verdadeira (compressão)",
        expressao: "ε_verd = −ln(1 − e_c)  ·  σ_verd = σ_eng · (1 − e_c)  ·  A = A₀ / (1 − e_c)",
      },
    ],
    referencias: [
      "ASTM E8/E8M — Standard Test Methods for Tension Testing of Metallic Materials.",
      "ASTM E9 — Standard Test Methods of Compression Testing of Metallic Materials at Room Temperature.",
      "Dieter, G. E. — Mechanical Metallurgy.",
      "Callister, W. D.; Rethwisch, D. G. — Ciência e Engenharia de Materiais.",
    ],
  },
  {
    id: "dureza",
    nome: "Dureza e Metalografia",
    categoria: "caracterizacao",
    categoriaLabel: "Caracterização",
    icon: Microscope,
    normas: ["ASTM E92 / E384", "ASTM E10", "ASTM E140", "ASTM E112"],
    resumo:
      "Dureza Vickers (pirâmide 136°) e Brinell com verificações geométricas (espessura mínima t_mín, razão 0,24 ≤ d/D ≤ 0,60 e assimetria), conversão empírica entre HV, HBW, HRC e HRB para aços não austeníticos via interpolação linear das tabelas ASTM E140 e tamanho de grão ASTM E112 (Jeffries e Heyn).",
    equacoes: [
      {
        rotulo: "Vickers (E92 / E384)",
        expressao: "HV = 2·F_kgf·sen(68°) / d²  ·  MPa = HV × 9,80665  ·  h = d / (2√2 · tan 68°)  ·  t_mín = 1,5·d",
      },
      {
        rotulo: "Brinell (E10)",
        expressao: "HBW = 2·F_kgf / [π·D·(D − √(D² − d²))]  ·  K = F_kgf / D²  ·  t_mín = 10·h",
      },
      {
        rotulo: "Conversão (E140)",
        expressao: "Tabelas 1 e 2 (HV 100–940, HBW 100–654, HRC 20–68, HRB 55–100)  ·  UTS ≈ 3,45 × HBW [MPa]",
      },
      {
        rotulo: "Grão (E112)",
        expressao: "Jeffries: G = 1 + log₂(0,064516 · N_A)  ·  Heyn: ℓ̄ = L / (M·P), G = −6,643856 · log₁₀(ℓ̄_mm) − 3,288",
      },
    ],
    referencias: [
      "ASTM E92 / E384 — Standard Test Methods for Vickers / Knoop and Vickers Hardness of Materials.",
      "ASTM E10 — Standard Test Method for Brinell Hardness of Metallic Materials.",
      "ASTM E140 — Standard Hardness Conversion Tables for Metals (Tabelas 1 e 2, aços não austeníticos).",
      "ASTM E112 — Standard Test Methods for Determining Average Grain Size; Vander Voort, G. F. — Metallography: Principles and Practice.",
    ],
  },
  {
    id: "drx",
    nome: "DRX Rápido",
    categoria: "caracterizacao",
    categoriaLabel: "Caracterização",
    icon: Atom,
    normas: ["Lei de Bragg", "Equação de Scherrer", "Raios X Cu / Co / Mo"],
    resumo:
      "Relação direta e inversa entre ângulo de difração 2θ e distância interplanar d_hkl, vetor de espalhamento q, conversão equivalente de 2θ entre tubos de Cu, Co e Mo, e estimativa do tamanho médio de cristalito por Scherrer com correção instrumental Gaussiana ou Lorentziana.",
    equacoes: [
      {
        rotulo: "Lei de Bragg",
        expressao: "n · λ = 2 · d_hkl · sen(θ)  ·  q = (4π · sen θ) / λ",
      },
      {
        rotulo: "Fontes λ [Å]",
        expressao: "Cu Kα₁ = 1,540598 (Kα = 1,54184)  ·  Co Kα₁ = 1,78897 (Kα = 1,79026)  ·  Mo Kα₁ = 0,70930 (Kα = 0,71073)",
      },
      {
        rotulo: "Equação de Scherrer",
        expressao: "D = (K · λ) / (β_ef · cos θ)  [K = 0,90 padrão, β_ef em radianos]",
      },
      {
        rotulo: "Correção instrumental",
        expressao: "Gaussiana: β_ef = √(β_obs² − β_inst²)  ·  Lorentziana: β_ef = β_obs − β_inst",
      },
    ],
    referencias: [
      "Cullity, B. D.; Stock, S. R. — Elements of X-Ray Diffraction.",
      "Klug, H. P.; Alexander, L. E. — X-Ray Diffraction Procedures for Polycrystalline and Amorphous Materials.",
      "Langford, J. I.; Wilson, A. J. C. (1978) — Scherrer after sixty years. J. Appl. Cryst., 11, 102–113.",
      "International Tables for Crystallography (Vol. C) — Comprimentos de onda característicos.",
    ],
  },
];

function ModalReferencias({ onFechar }) {
  const [filtro, setFiltro] = useState("todos");

  useEffect(() => {
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function aoPressionarTecla(e) {
      if (e.key === "Escape") onFechar();
    }

    window.addEventListener("keydown", aoPressionarTecla);
    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener("keydown", aoPressionarTecla);
    };
  }, [onFechar]);

  const modulosVisiveis = useMemo(
    () =>
      filtro === "todos"
        ? REFERENCIAS_MODULOS
        : REFERENCIAS_MODULOS.filter((mod) => mod.categoria === filtro),
    [filtro]
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-referencias"
    >
      <div className="bg-white dark:bg-[#141720] border border-slate-200 dark:border-white/10 rounded-3xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-white/10 shrink-0">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-500/25 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0 mt-0.5">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="titulo-modal-referencias"
                className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Fundamentação Teórica e Referências
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Equações, constantes e normas técnicas implementadas nos 10 módulos do LabCalc.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de filtros */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] shrink-0">
          <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-slate-200/75 border border-slate-300/70 dark:bg-slate-800/80 dark:border-transparent">
            {FILTROS_CATEGORIA.map((item) => {
              const ativo = filtro === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFiltro(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    ativo
                      ? "bg-slate-900 text-white shadow-sm dark:bg-indigo-600 dark:text-white"
                      : "text-slate-700 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`font-mono text-[11px] px-1.5 py-0.2 rounded-full ${
                      ativo
                        ? "bg-white/20 text-white"
                        : "bg-slate-300/70 text-slate-700 dark:bg-white/10 dark:text-slate-300"
                    }`}
                  >
                    {item.total}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {modulosVisiveis.length} {modulosVisiveis.length === 1 ? "módulo" : "módulos"}
          </span>
        </div>

        {/* Lista de módulos */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4 overscroll-contain">
          {modulosVisiveis.map((mod) => {
            const Icone = mod.icon;
            const ehFormulacao = mod.categoria === "formulacao";
            return (
              <section
                key={mod.id}
                className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                      <Icone className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
                        {mod.nome}
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                      ehFormulacao
                        ? "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25"
                    }`}
                  >
                    {mod.categoriaLabel}
                  </span>
                </div>

                {/* Badges de normas / bases */}
                <div className="flex flex-wrap gap-1.5">
                  {mod.normas.map((norma) => (
                    <span
                      key={norma}
                      className="text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800/80 border border-slate-300/80 dark:border-white/10 text-slate-700 dark:text-slate-300"
                    >
                      {norma}
                    </span>
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {mod.resumo}
                </p>

                {/* Equações principais */}
                <div className="rounded-xl bg-white dark:bg-[#0d1017] border border-slate-200/90 dark:border-white/8 divide-y divide-slate-100 dark:divide-white/5">
                  {mod.equacoes.map((eq) => (
                    <div
                      key={eq.rotulo}
                      className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
                    >
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 sm:w-44 shrink-0">
                        {eq.rotulo}
                      </span>
                      <code className="font-mono text-xs text-slate-900 dark:text-slate-100 break-words">
                        {eq.expressao}
                      </code>
                    </div>
                  ))}
                </div>

                {/* Referências bibliográficas / técnicas */}
                <div className="pt-0.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Referências
                  </p>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                    {mod.referencias.map((ref) => (
                      <li key={ref}>{ref}</li>
                    ))}
                  </ul>
                </div>
              </section>
            );
          })}
        </div>

        {/* Rodapé discreto */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.02] text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 shrink-0">
          Uso acadêmico e de apoio à bancada: valide parâmetros críticos, fatores de segurança, margens de perda e critérios de ensaio conforme o Procedimento Operacional Padrão (POP) do laboratório e as edições vigentes das normas técnicas.
        </div>
      </div>
    </div>
  );
}

export default memo(ModalReferencias);
