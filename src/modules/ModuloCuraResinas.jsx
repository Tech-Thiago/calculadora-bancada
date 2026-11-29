import { useMemo, useState } from "react";
import { AlertTriangle, RefreshCw, Scale } from "lucide-react";
import sistemasResinasData from "../data/sistemasResinas.json";
import reagentesData from "../data/reagentes.json";
import {
  EXEMPLOS_FIBRAS_PRESET,
  calcularCuraResina,
  calcularFracaoFibraResina,
  parseRazaoMassica,
} from "../utils/calculoCuraResinas";
import { carregarReagentesCustom } from "../utils/storage";
import AutocompleteInput from "../components/AutocompleteInput";
import BarraProporcao from "../components/BarraProporcao";
import AtalhosEscala from "../components/AtalhosEscala";
import InputStepper from "../components/InputStepper";
import { TEMAS_MODULO } from "../utils/temaModulos";
import { parseNumeroBr, sanitizarNumeroDecimal } from "../utils/numeroInput";

const tema = TEMAS_MODULO.cura_resinas;
const SISTEMAS = sistemasResinasData?.sistemas || [];

export default function ModuloCuraResinas({ onAbrirModoBalanca }) {
  const sistemaInicial = SISTEMAS[0];
  const razaoInicial = parseRazaoMassica(sistemaInicial?.razao_massica_a_b || "100 : 13.0");

  const [submodo, setSubmodo] = useState("razao"); // "razao" | "fibra"
  const [sistemaId, setSistemaId] = useState(sistemaInicial?.id || "");

  // Estado comum de batelada
  const [alvoTipo, setAlvoTipo] = useState("massa_total");
  const [alvoValor, setAlvoValor] = useState("100");
  const [perdaPct, setPerdaPct] = useState("5");

  // Estado Submodo 1: Razão Massa <-> Volume
  const [modoRazao, setModoRazao] = useState(
    sistemaInicial?.modo_calculo === "estequiometrico" ? "estequiometrico" : "massa"
  );
  const [nomeParteA, setNomeParteA] = useState(sistemaInicial?.parte_a?.nome || "Parte A (Resina)");
  const [nomeParteB, setNomeParteB] = useState(
    sistemaInicial?.parte_b?.nome || "Parte B (Endurecedor)"
  );
  const [partesA, setPartesA] = useState(razaoInicial.valido ? String(razaoInicial.partesA) : "100");
  const [partesB, setPartesB] = useState(razaoInicial.valido ? String(razaoInicial.partesB) : "13");
  const [eew, setEew] = useState(
    sistemaInicial?.parte_a?.eew_g_eq ? String(sistemaInicial.parte_a.eew_g_eq) : "187"
  );
  const [ahew, setAhew] = useState(
    sistemaInicial?.parte_b?.ahew_g_eq ? String(sistemaInicial.parte_b.ahew_g_eq) : "24.4"
  );
  const [fatorK, setFatorK] = useState("1.0");
  const [densidadeA, setDensidadeA] = useState(
    sistemaInicial?.parte_a?.densidade_g_cm3 != null
      ? String(sistemaInicial.parte_a.densidade_g_cm3)
      : ""
  );
  const [densidadeB, setDensidadeB] = useState(
    sistemaInicial?.parte_b?.densidade_g_cm3 != null
      ? String(sistemaInicial.parte_b.densidade_g_cm3)
      : ""
  );
  const [densidadeCurada, setDensidadeCurada] = useState(
    sistemaInicial?.densidade_mistura_curada_g_cm3 != null
      ? String(sistemaInicial.densidade_mistura_curada_g_cm3)
      : ""
  );
  const [razaoVolumetricaDireta, setRazaoVolumetricaDireta] = useState(
    sistemaInicial?.razao_volumetrica_a_b || ""
  );

  // Estado Submodo 2: Fibra / Carga + Resina
  const [nomeFibra, setNomeFibra] = useState("Fibra de Carbono PAN");
  const [densidadeFibra, setDensidadeFibra] = useState("1.78");
  const [modoFracaoFibra, setModoFracaoFibra] = useState("vol");
  const [fracaoFibraPct, setFracaoFibraPct] = useState("40");
  const [densidadeMatriz, setDensidadeMatriz] = useState("1.1328");
  const [decomporMatriz, setDecomporMatriz] = useState(true);

  const opcoesFibrasCargas = useMemo(() => {
    const oficiais = reagentesData.reagentes
      .filter(
        (r) =>
          r.estado === "solido" &&
          r.densidade_g_cm3 &&
          (r.modulos.includes("compositos") || r.modulos.includes("polimeros"))
      )
      .map((r) => ({
        id: r.id,
        chavePrincipal: r.nome,
        titulo: r.nome,
        subtitulo: `${r.densidade_g_cm3} g/cm³`,
        busca: `${r.nome} ${r.formula || ""} ${(r.apelidos || []).join(" ")}`,
        dados: { nome: r.nome, densidade: r.densidade_g_cm3 },
      }));

    const custom = carregarReagentesCustom()
      .filter((r) => r.densidade_g_cm3)
      .map((r) => ({
        id: r.id,
        chavePrincipal: r.nome,
        titulo: `${r.nome} ★`,
        subtitulo: `${r.densidade_g_cm3} g/cm³`,
        busca: `${r.nome} ${r.formula || ""}`,
        dados: { nome: r.nome, densidade: r.densidade_g_cm3 },
      }));

    return [...custom, ...oficiais];
  }, []);

  const sistemaAtual = useMemo(
    () => SISTEMAS.find((s) => s.id === sistemaId) || null,
    [sistemaId]
  );

  const resultadoCura = useMemo(
    () =>
      calcularCuraResina({
        modoRazao,
        partesA,
        partesB,
        eew,
        ahew,
        fatorEstequiometricoK: fatorK,
        densidadeA,
        densidadeB,
        densidadeCurada,
        razaoVolumetricaDireta,
        alvoTipo,
        alvoValor,
        perdaPct,
      }),
    [
      modoRazao,
      partesA,
      partesB,
      eew,
      ahew,
      fatorK,
      densidadeA,
      densidadeB,
      densidadeCurada,
      razaoVolumetricaDireta,
      alvoTipo,
      alvoValor,
      perdaPct,
    ]
  );

  const resultadoFibra = useMemo(() => {
    if (submodo !== "fibra") return null;
    const alvoFibra = alvoTipo === "volume_total" ? "volume_total" : "massa_total";
    const phrAtual =
      decomporMatriz && resultadoCura.valido ? resultadoCura.phr : null;
    return calcularFracaoFibraResina({
      modoFracao: modoFracaoFibra,
      fracaoFibraPct,
      densidadeMatriz,
      densidadeFibra,
      alvoTipo: alvoFibra,
      alvoValor,
      perdaPct,
      phrEndurecedor: phrAtual,
      densidadeA: decomporMatriz && densidadeA.trim() !== "" ? densidadeA : null,
      densidadeB: decomporMatriz && densidadeB.trim() !== "" ? densidadeB : null,
    });
  }, [
    submodo,
    alvoTipo,
    decomporMatriz,
    resultadoCura,
    modoFracaoFibra,
    fracaoFibraPct,
    densidadeMatriz,
    densidadeFibra,
    alvoValor,
    perdaPct,
    densidadeA,
    densidadeB,
  ]);

  function selecionarSistema(id) {
    setSistemaId(id);
    const sis = SISTEMAS.find((s) => s.id === id);
    if (!sis) return;

    setNomeParteA(sis.parte_a?.nome || "Parte A");
    setNomeParteB(sis.parte_b?.nome || "Parte B");

    const parsed = parseRazaoMassica(sis.razao_massica_a_b || "");
    if (parsed.valido) {
      setPartesA(String(parsed.partesA));
      setPartesB(String(parsed.partesB));
    }

    if (
      sis.modo_calculo === "estequiometrico" &&
      sis.parte_a?.eew_g_eq != null &&
      sis.parte_b?.ahew_g_eq != null
    ) {
      setModoRazao("estequiometrico");
      setEew(String(sis.parte_a.eew_g_eq));
      setAhew(String(sis.parte_b.ahew_g_eq));
      setFatorK("1.0");
    } else {
      setModoRazao("massa");
    }

    const dA = sis.parte_a?.densidade_g_cm3;
    const dB = sis.parte_b?.densidade_g_cm3;
    const dC = sis.densidade_mistura_curada_g_cm3;

    setDensidadeA(dA != null ? String(dA) : "");
    setDensidadeB(dB != null ? String(dB) : "");
    setDensidadeCurada(dC != null ? String(dC) : "");
    setRazaoVolumetricaDireta(sis.razao_volumetrica_a_b || "");

    if ((dA == null || dB == null) && alvoTipo === "volume_total") {
      setAlvoTipo("massa_total");
    }

    // Atualiza densidade da matriz para a aba de fibras se disponível
    if (dC != null) {
      setDensidadeMatriz(String(dC));
    } else if (dA != null && dB != null && parsed.valido) {
      const wA = parsed.partesA / (parsed.partesA + parsed.partesB);
      const wB = 1 - wA;
      const rhoMistura = 1 / (wA / dA + wB / dB);
      setDensidadeMatriz(rhoMistura.toFixed(4));
    }
  }

  function sincronizarDensidadeMatriz() {
    if (!resultadoCura.valido || resultadoCura.densidadeEfetivaMatrizGCm3 == null) return;
    setDensidadeMatriz(resultadoCura.densidadeEfetivaMatrizGCm3.toFixed(4));
  }

  function handleAbrirBalanca() {
    if (!onAbrirModoBalanca) return;

    if (submodo === "razao") {
      if (!resultadoCura.valido) return;
      onAbrirModoBalanca({
        titulo: sistemaAtual?.nome || "Cura de Resina Bicomponente",
        subtitulo: `Razão: 100 : ${resultadoCura.phr.toFixed(2)} phr · Total: ${resultadoCura.massaTotalG.toFixed(4)} g`,
        itens: [
          {
            id: "parte-a",
            nome: nomeParteA,
            massaG: resultadoCura.massaAG,
            detalhe: `${resultadoCura.wtPctA.toFixed(2)}% wt${
              resultadoCura.volumeAMl !== null ? ` · ${resultadoCura.volumeAMl.toFixed(2)} mL` : ""
            }`,
          },
          {
            id: "parte-b",
            nome: nomeParteB,
            massaG: resultadoCura.massaBG,
            detalhe: `${resultadoCura.wtPctB.toFixed(2)}% wt · ${resultadoCura.phr.toFixed(2)} phr${
              resultadoCura.volumeBMl !== null ? ` · ${resultadoCura.volumeBMl.toFixed(2)} mL` : ""
            }`,
          },
        ],
      });
      return;
    }

    if (!resultadoFibra?.valido) return;
    const itens = [
      {
        id: "fibra-carga",
        nome: nomeFibra || "Fibra / Carga",
        massaG: resultadoFibra.massaFibraG,
        detalhe: `${resultadoFibra.wtFibraPct.toFixed(2)}% wt · ${resultadoFibra.volFibraPct.toFixed(2)}% vol (${resultadoFibra.volumeFibraCm3.toFixed(2)} cm³)`,
      },
    ];

    if (resultadoFibra.massaParteAG !== null && resultadoFibra.massaParteBG !== null) {
      itens.push(
        {
          id: "matriz-parte-a",
          nome: `${nomeParteA} (Matriz)`,
          massaG: resultadoFibra.massaParteAG,
          detalhe: `${resultadoFibra.wtMatrizPct.toFixed(2)}% matriz total${
            resultadoFibra.volumeParteAMl !== null
              ? ` · ${resultadoFibra.volumeParteAMl.toFixed(2)} mL`
              : ""
          }`,
        },
        {
          id: "matriz-parte-b",
          nome: `${nomeParteB} (Matriz)`,
          massaG: resultadoFibra.massaParteBG,
          detalhe: `${resultadoFibra.phrEndurecedor.toFixed(2)} phr sobre Parte A${
            resultadoFibra.volumeParteBMl !== null
              ? ` · ${resultadoFibra.volumeParteBMl.toFixed(2)} mL`
              : ""
          }`,
        }
      );
    } else {
      itens.push({
        id: "matriz-total",
        nome: sistemaAtual?.nome || "Matriz polimérica",
        massaG: resultadoFibra.massaMatrizG,
        detalhe: `${resultadoFibra.wtMatrizPct.toFixed(2)}% wt · ${resultadoFibra.volMatrizPct.toFixed(2)}% vol (${resultadoFibra.volumeMatrizCm3.toFixed(2)} cm³)`,
      });
    }

    onAbrirModoBalanca({
      titulo: `Compósito (${nomeFibra || "Reforço"} + Matriz)`,
      subtitulo: `ρ compósito: ${resultadoFibra.densidadeCompositaGCm3.toFixed(4)} g/cm³ · Total: ${resultadoFibra.massaTotalG.toFixed(4)} g`,
      itens,
    });
  }

  const resultadoAtivo = submodo === "razao" ? resultadoCura : resultadoFibra;
  const fracaoSliderVal = Math.min(100, Math.max(0, parseNumeroBr(fracaoFibraPct, 0)));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* COLUNA ESQUERDA */}
      <div className="xl:col-span-7 space-y-5">
        <section className="bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Sistema de resina e parâmetros da batelada
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              {SISTEMAS.length} sistemas curados
            </span>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => setSubmodo("razao")}
              className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                submodo === "razao"
                  ? tema.pillAtiva
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              Razão Massa ↔ Volume
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmodo("fibra");
                if (alvoTipo === "massa_parte_a") setAlvoTipo("massa_total");
              }}
              className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                submodo === "fibra"
                  ? tema.pillAtiva
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              Fibra / Carga + Resina
            </button>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-500">
              Banco de sistemas de resinas (TDS / Literatura)
            </label>
            <select
              value={sistemaId}
              onChange={(e) => selecionarSistema(e.target.value)}
              aria-label="Sistema de resina"
              className="w-full px-3.5 py-2.5 text-sm font-semibold"
            >
              {SISTEMAS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome} ({s.razao_massica_a_b} m/m)
                </option>
              ))}
            </select>

            {sistemaAtual && (
              <div className="p-3.5 bg-slate-50 text-xs text-slate-600 space-y-1">
                <div className="font-medium text-slate-800">
                  {sistemaAtual.observacao_densidade}
                </div>
                <div className="text-[11px] text-slate-500">Fonte: {sistemaAtual.fonte}</div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Meta de cálculo
              </label>
              <select
                value={alvoTipo}
                onChange={(e) => setAlvoTipo(e.target.value)}
                aria-label="Tipo de meta"
                className="w-full px-3.5 py-2.5 text-xs font-bold"
              >
                <option value="massa_total">Massa total (g)</option>
                <option value="volume_total">Volume total (mL / cm³)</option>
                {submodo === "razao" && (
                  <option value="massa_parte_a">Massa da Parte A (g)</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Valor da meta ({alvoTipo === "volume_total" ? "mL" : "g"})
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={alvoValor}
                onChange={(e) => setAlvoValor(sanitizarNumeroDecimal(e.target.value))}
                placeholder="100"
                className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
              />
              <AtalhosEscala
                valorAtual={alvoValor}
                onChange={setAlvoValor}
                unidade={alvoTipo === "volume_total" ? "mL" : "g"}
                presets={[25, 50, 100, 250]}
                chipHover={tema.chipHover}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Margem de perda (%)
              </label>
              <InputStepper
                value={perdaPct}
                onChange={setPerdaPct}
                step={1}
                min={0}
                ariaLabel="Margem de perda (%)"
              />
            </div>
          </div>
        </section>

        {submodo === "razao" ? (
          <section className="bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Proporção bicomponente e densidades
              </h3>
              <div className="grid grid-cols-3 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                {[
                  { id: "massa", label: "Massa (m/m)" },
                  { id: "volume", label: "Volume (v/v)" },
                  { id: "estequiometrico", label: "EEW / AHEW" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setModoRazao(m.id)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                      modoRazao === m.id
                        ? tema.pillAtiva
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {modoRazao === "estequiometrico" ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    EEW da resina (g/eq)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={eew}
                    onChange={(e) => setEew(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="187"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    AHEW endurecedor (g/eq)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={ahew}
                    onChange={(e) => setAhew(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="24.4"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Fator estequiométrico (k)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={fatorK}
                    onChange={(e) => setFatorK(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="1.0"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Partes Parte A ({modoRazao === "massa" ? "massa" : "volume"})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={partesA}
                    onChange={(e) => setPartesA(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="100"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Partes Parte B ({modoRazao === "massa" ? "massa" : "volume"})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={partesB}
                    onChange={(e) => setPartesB(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="13.0"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                  Densidade Parte A — ρ<sub className="pr-0.5">A</sub> (g/cm³)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={densidadeA}
                  onChange={(e) => setDensidadeA(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Opcional em massa"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                  Densidade Parte B — ρ<sub className="pr-0.5">B</sub> (g/cm³)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={densidadeB}
                  onChange={(e) => setDensidadeB(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Opcional em massa"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                  Densidade curada (g/cm³) · opcional
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={densidadeCurada}
                  onChange={(e) => setDensidadeCurada(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 1.14"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>
            </div>
          </section>
        ) : (
          <section className="bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Reforço / carga e matriz polimérica
              </h3>
              <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setModoFracaoFibra("vol")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoFracaoFibra === "vol"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  % vol (v<sub className="pr-0.5">f</sub>)
                </button>
                <button
                  type="button"
                  onClick={() => setModoFracaoFibra("wt")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoFracaoFibra === "wt"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  % wt (w<sub className="pr-0.5">f</sub>)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-8">
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Fibra / carga do banco (reagentes.json)
                </label>
                <AutocompleteInput
                  value={nomeFibra}
                  onChange={setNomeFibra}
                  onSelect={(dados) => {
                    setNomeFibra(dados.nome);
                    setDensidadeFibra(String(dados.densidade));
                  }}
                  opcoes={opcoesFibrasCargas}
                  placeholder="Buscar: fibra carbono, vidro E, sílica..."
                  className="w-full px-3.5 py-2.5 text-sm font-medium"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Densidade reforço — ρ<sub className="pr-0.5">f</sub> (g/cm³)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={densidadeFibra}
                  onChange={(e) => setDensidadeFibra(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="1.78"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-400 mr-1">Reforços:</span>
              {EXEMPLOS_FIBRAS_PRESET.map((f) => (
                <button
                  key={f.nome}
                  type="button"
                  onClick={() => {
                    setNomeFibra(f.nome);
                    setDensidadeFibra(String(f.densidadeGCm3));
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
                >
                  {f.nome} ({f.densidadeGCm3.toFixed(2)})
                </button>
              ))}
            </div>

            <div className="p-4 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-semibold text-slate-500">
                  Fração de fibra / carga em{" "}
                  {modoFracaoFibra === "vol" ? (
                    <>
                      % vol (v<sub className="pr-0.5">f</sub>)
                    </>
                  ) : (
                    <>
                      % wt (w<sub className="pr-0.5">f</sub>)
                    </>
                  )}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={fracaoFibraPct}
                  onChange={(e) => setFracaoFibraPct(sanitizarNumeroDecimal(e.target.value))}
                  aria-label="Fração de fibra (%)"
                  className="w-24 px-3 py-1.5 text-sm font-mono font-bold text-right"
                />
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-slate-400">0%</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={fracaoSliderVal}
                  aria-label="Ajuste rápido da fração de fibra/carga"
                  onChange={(e) => setFracaoFibraPct(e.target.value)}
                  className={`w-full h-1.5 rounded-lg cursor-pointer ${tema.sliderAccent}`}
                />
                <span className="text-[11px] font-mono text-slate-400">100%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-6">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-semibold text-slate-500">
                    Densidade da matriz — ρ<sub className="pr-0.5">m</sub> (g/cm³)
                  </label>
                  {resultadoCura.valido && resultadoCura.densidadeEfetivaMatrizGCm3 !== null && (
                    <button
                      type="button"
                      onClick={sincronizarDensidadeMatriz}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${tema.botaoSecundario}`}
                    >
                      <RefreshCw className="w-3 h-3" /> Usar sistema
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={densidadeMatriz}
                  onChange={(e) => setDensidadeMatriz(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="1.1328"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div className="sm:col-span-6">
                <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={decomporMatriz}
                    onChange={(e) => setDecomporMatriz(e.target.checked)}
                    className="w-4 h-4 rounded accent-orange-600 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-slate-700">
                    Decompor matriz em Parte A + B{" "}
                    {resultadoCura.valido && (
                      <span className="font-mono text-slate-500">
                        ({resultadoCura.phr.toFixed(1)} phr)
                      </span>
                    )}
                  </span>
                </label>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* COLUNA DIREITA: RESUMO BENTO */}
      <div className="xl:col-span-5 xl:sticky xl:top-5">
        {!resultadoAtivo?.valido ? (
          <div className="p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 text-sm font-medium">
            {resultadoAtivo?.erro}
          </div>
        ) : (
          <aside className="bg-white p-6 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Resultado
              </span>
              <span
                className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full border ${tema.headerBadge}`}
              >
                Estequiometria · Cura
              </span>
            </div>

            {submodo === "razao" ? (
              <>
                <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
                  <span
                    className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}
                  >
                    <span className="uppercase">Massa total da batelada</span>{" "}
                    <span className="normal-case tracking-normal">(m<sub className="pr-0.5">A</sub> + m<sub className="pr-0.5">B</sub>)</span>
                  </span>
                  <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                    {resultadoCura.massaTotalG.toFixed(3)}
                    <span className="text-lg font-semibold text-slate-400 ml-1.5">g</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                    {resultadoCura.volumeTotalMl !== null
                      ? `Volume total: ${resultadoCura.volumeTotalMl.toFixed(2)} mL · ρ mistura: ${resultadoCura.densidadeMisturaLiquidaGCm3.toFixed(4)} g/cm³`
                      : "Pesagem gravimétrica (volumes por densidade indisponíveis)"}
                  </div>

                  <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Dosagem (phr)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoCura.phr.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Parte A (m<sub className="pr-0.5">A</sub>)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoCura.massaAG.toFixed(3)} g
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Parte B (m<sub className="pr-0.5">B</sub>)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoCura.massaBG.toFixed(3)} g
                      </span>
                    </div>
                  </div>
                </div>

                {resultadoCura.alertas.length > 0 && (
                  <div className="space-y-2">
                    {resultadoCura.alertas.map((alerta) => (
                      <div
                        key={alerta}
                        role="alert"
                        className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-700/50 text-xs font-medium text-amber-900 dark:text-amber-200"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <span>{alerta}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-4">
                  <BarraProporcao
                    titulo="Proporção em massa (% wt)"
                    segmentos={[
                      { id: "parte-a-wt", nome: nomeParteA, pct: resultadoCura.wtPctA },
                      { id: "parte-b-wt", nome: nomeParteB, pct: resultadoCura.wtPctB },
                    ]}
                  />
                  {resultadoCura.volumesDisponiveis && (
                    <BarraProporcao
                      titulo="Proporção em volume (% vol)"
                      segmentos={[
                        { id: "parte-a-vol", nome: nomeParteA, pct: resultadoCura.volPctA },
                        { id: "parte-b-vol", nome: nomeParteB, pct: resultadoCura.volPctB },
                      ]}
                    />
                  )}
                </div>

                <div className="space-y-2 pt-2">
                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {nomeParteA}
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {resultadoCura.wtPctA.toFixed(2)}% wt
                        {resultadoCura.volumeAMl !== null &&
                          ` · ${resultadoCura.volPctA.toFixed(2)}% vol · ${resultadoCura.volumeAMl.toFixed(2)} mL`}
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultadoCura.massaAG.toFixed(3)} g
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {nomeParteB}
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {resultadoCura.wtPctB.toFixed(2)}% wt · {resultadoCura.phr.toFixed(2)} phr
                        {resultadoCura.volumeBMl !== null &&
                          ` · ${resultadoCura.volPctB.toFixed(2)}% vol · ${resultadoCura.volumeBMl.toFixed(2)} mL`}
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultadoCura.massaBG.toFixed(3)} g
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Razão mássica e volumétrica
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {resultadoCura.volumesDisponiveis
                          ? `100 : ${resultadoCura.razaoVolBPor100A.toFixed(2)} v/v (${resultadoCura.razaoVolAPor1B.toFixed(2)} : 1)`
                          : resultadoCura.razaoVolumetricaDireta
                            ? `Razão vol. direta (TDS): ${resultadoCura.razaoVolumetricaDireta}`
                            : "Razão volumétrica indisponível"}
                      </div>
                    </div>
                    <div className={`font-mono text-sm font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      100 : {resultadoCura.phr.toFixed(2)} m/m
                    </div>
                  </div>
                </div>
              </>
            ) : (
              resultadoFibra && (
                <>
                  <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
                    <span
                      className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}
                    >
                      <span className="uppercase">Densidade teórica do compósito</span>{" "}
                      <span className="normal-case tracking-normal">
                        (ρ<sub className="pr-0.5">c</sub>)
                      </span>
                    </span>
                    <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                      {resultadoFibra.densidadeCompositaGCm3.toFixed(4)}
                      <span className="text-lg font-semibold text-slate-400 ml-1.5">g/cm³</span>
                    </div>
                    <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                      Massa total: {resultadoFibra.massaTotalG.toFixed(3)} g · Volume:{" "}
                      {resultadoFibra.volumeTotalCm3.toFixed(2)} cm³
                    </div>

                    <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                      <div>
                        <span className="block text-[11px] font-medium text-slate-500">
                          Reforço (w<sub className="pr-0.5">f</sub>)
                        </span>
                        <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                          {resultadoFibra.wtFibraPct.toFixed(2)}%
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] font-medium text-slate-500">
                          Reforço (v<sub className="pr-0.5">f</sub>)
                        </span>
                        <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                          {resultadoFibra.volFibraPct.toFixed(2)}%
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] font-medium text-slate-500">
                          Matriz total
                        </span>
                        <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                          {resultadoFibra.massaMatrizG.toFixed(2)} g
                        </span>
                      </div>
                    </div>
                  </div>

                  {resultadoFibra.alertas.length > 0 && (
                    <div className="space-y-2">
                      {resultadoFibra.alertas.map((alerta) => (
                        <div
                          key={alerta}
                          role="alert"
                          className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-700/50 text-xs font-medium text-amber-900 dark:text-amber-200"
                        >
                          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <span>{alerta}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-4">
                    <BarraProporcao
                      titulo="Distribuição em massa (% wt)"
                      segmentos={[
                        {
                          id: "fibra-wt",
                          nome: nomeFibra || "Fibra / Carga",
                          pct: resultadoFibra.wtFibraPct,
                        },
                        { id: "matriz-wt", nome: "Matriz", pct: resultadoFibra.wtMatrizPct },
                      ]}
                    />
                    <BarraProporcao
                      titulo="Distribuição em volume (% vol)"
                      segmentos={[
                        {
                          id: "fibra-vol",
                          nome: nomeFibra || "Fibra / Carga",
                          pct: resultadoFibra.volFibraPct,
                        },
                        { id: "matriz-vol", nome: "Matriz", pct: resultadoFibra.volMatrizPct },
                      ]}
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {nomeFibra || "Fibra / Carga"}
                        </div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                          {resultadoFibra.wtFibraPct.toFixed(2)}% wt ·{" "}
                          {resultadoFibra.volFibraPct.toFixed(2)}% vol ·{" "}
                          {resultadoFibra.volumeFibraCm3.toFixed(2)} cm³
                        </div>
                      </div>
                      <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                        {resultadoFibra.massaFibraG.toFixed(3)} g
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900">
                          Matriz polimérica total
                        </div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                          {resultadoFibra.wtMatrizPct.toFixed(2)}% wt ·{" "}
                          {resultadoFibra.volMatrizPct.toFixed(2)}% vol ·{" "}
                          {resultadoFibra.volumeMatrizCm3.toFixed(2)} cm³
                        </div>
                      </div>
                      <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                        {resultadoFibra.massaMatrizG.toFixed(3)} g
                      </div>
                    </div>

                    {resultadoFibra.massaParteAG !== null && (
                      <>
                        <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900 truncate">
                              ↳ {nomeParteA}
                            </div>
                            <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                              {resultadoFibra.volumeParteAMl !== null
                                ? `${resultadoFibra.volumeParteAMl.toFixed(2)} mL`
                                : "Volume indisponível"}
                            </div>
                          </div>
                          <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                            {resultadoFibra.massaParteAG.toFixed(3)} g
                          </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900 truncate">
                              ↳ {nomeParteB}
                            </div>
                            <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                              {resultadoFibra.phrEndurecedor.toFixed(2)} phr
                              {resultadoFibra.volumeParteBMl !== null &&
                                ` · ${resultadoFibra.volumeParteBMl.toFixed(2)} mL`}
                            </div>
                          </div>
                          <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                            {resultadoFibra.massaParteBG.toFixed(3)} g
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )
            )}

            {onAbrirModoBalanca && (
              <button
                type="button"
                onClick={handleAbrirBalanca}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold transition cursor-pointer ${tema.botaoPrimario}`}
              >
                <Scale className="w-4 h-4" /> Abrir Modo Balança
              </button>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
