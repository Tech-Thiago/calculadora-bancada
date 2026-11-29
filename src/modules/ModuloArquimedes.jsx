import { useMemo, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import {
  EXEMPLOS_ARQUIMEDES_PRESET,
  LIQUIDOS_IMERSAO_PRESET,
  MATERIAIS_DENSIDADE_TEORICA_PRESET,
  calcularArquimedes,
  calcularDensidadeAgua,
} from "../utils/calculoArquimedes";
import BarraProporcao from "../components/BarraProporcao";
import { TEMAS_MODULO } from "../utils/temaModulos";
import { parseNumeroBr, sanitizarNumeroDecimal } from "../utils/numeroInput";

const tema = TEMAS_MODULO.arquimedes;

function formatarDensidade(valorKgM3, unidadeDensidade) {
  if (unidadeDensidade === "kg/m3") {
    return `${valorKgM3.toFixed(1)} kg/m³`;
  }
  return `${(valorKgM3 / 1000).toFixed(4)} g/cm³`;
}

function formatarDensidadePrincipal(valorKgM3, unidadeDensidade) {
  if (unidadeDensidade === "kg/m3") {
    return {
      principal: valorKgM3.toFixed(1),
      unidade: "kg/m³",
      secundaria: `${(valorKgM3 / 1000).toFixed(4)} g/cm³`,
    };
  }
  return {
    principal: (valorKgM3 / 1000).toFixed(4),
    unidade: "g/cm³",
    secundaria: `${valorKgM3.toFixed(1)} kg/m³`,
  };
}

function formatarNumeroLimpo(num, casas = 4) {
  return String(Number(num.toFixed(casas)));
}

export default function ModuloArquimedes() {
  const exemploInicial = EXEMPLOS_ARQUIMEDES_PRESET[0];

  const [unidadeMassa, setUnidadeMassa] = useState(exemploInicial.unidadeMassa);
  const [unidadeDensidade, setUnidadeDensidade] = useState(exemploInicial.unidadeDensidade);
  const [modoLiquido, setModoLiquido] = useState(exemploInicial.modoLiquido);
  const [temperaturaAgua, setTemperaturaAgua] = useState(exemploInicial.temperaturaAgua);
  const [unidadeTemperatura, setUnidadeTemperatura] = useState(exemploInicial.unidadeTemperatura);
  const [densidadeLiquido, setDensidadeLiquido] = useState(exemploInicial.densidadeLiquido);

  const [massaSeca, setMassaSeca] = useState(exemploInicial.massaSeca);
  const [massaUmida, setMassaUmida] = useState(exemploInicial.massaUmida);
  const [massaImersa, setMassaImersa] = useState(exemploInicial.massaImersa);
  const [densidadeTeorica, setDensidadeTeorica] = useState(exemploInicial.densidadeTeorica);

  const infoAgua = useMemo(() => {
    if (modoLiquido !== "agua") return null;
    return calcularDensidadeAgua(temperaturaAgua, unidadeTemperatura);
  }, [modoLiquido, temperaturaAgua, unidadeTemperatura]);

  const resultado = useMemo(
    () =>
      calcularArquimedes({
        massaSeca,
        massaUmida,
        massaImersa,
        unidadeMassa,
        modoLiquido,
        temperaturaAgua,
        unidadeTemperatura,
        densidadeLiquido,
        densidadeTeorica,
        unidadeDensidade,
      }),
    [
      massaSeca,
      massaUmida,
      massaImersa,
      unidadeMassa,
      modoLiquido,
      temperaturaAgua,
      unidadeTemperatura,
      densidadeLiquido,
      densidadeTeorica,
      unidadeDensidade,
    ]
  );

  function alternarUnidadeDensidade(novaUnidade) {
    if (novaUnidade === unidadeDensidade) return;
    const fator = novaUnidade === "kg/m3" ? 1000 : 0.001;

    const liqNum = parseNumeroBr(densidadeLiquido);
    if (Number.isFinite(liqNum) && densidadeLiquido.trim() !== "") {
      setDensidadeLiquido(formatarNumeroLimpo(liqNum * fator, novaUnidade === "kg/m3" ? 2 : 6));
    }

    const thNum = parseNumeroBr(densidadeTeorica);
    if (Number.isFinite(thNum) && densidadeTeorica.trim() !== "") {
      setDensidadeTeorica(formatarNumeroLimpo(thNum * fator, novaUnidade === "kg/m3" ? 2 : 6));
    }

    setUnidadeDensidade(novaUnidade);
  }

  function alternarUnidadeTemperatura(novaUnidade) {
    if (novaUnidade === unidadeTemperatura) return;
    const tempNum = parseNumeroBr(temperaturaAgua);
    if (Number.isFinite(tempNum) && temperaturaAgua.trim() !== "") {
      const convertida = novaUnidade === "K" ? tempNum + 273.15 : tempNum - 273.15;
      setTemperaturaAgua(formatarNumeroLimpo(convertida, 2));
    }
    setUnidadeTemperatura(novaUnidade);
  }

  function aplicarExemplo(nome) {
    const preset = EXEMPLOS_ARQUIMEDES_PRESET.find((e) => e.nome === nome);
    if (!preset) return;
    setUnidadeMassa(preset.unidadeMassa);
    setUnidadeDensidade(preset.unidadeDensidade);
    setModoLiquido(preset.modoLiquido);
    setTemperaturaAgua(preset.temperaturaAgua);
    setUnidadeTemperatura(preset.unidadeTemperatura);
    setDensidadeLiquido(preset.densidadeLiquido);
    setMassaSeca(preset.massaSeca);
    setMassaUmida(preset.massaUmida);
    setMassaImersa(preset.massaImersa);
    setDensidadeTeorica(preset.densidadeTeorica);
  }

  function selecionarLiquidoPreset(liquido) {
    if (liquido.modoLiquido === "agua") {
      setModoLiquido("agua");
      return;
    }
    setModoLiquido("manual");
    const valor =
      unidadeDensidade === "kg/m3"
        ? formatarNumeroLimpo(liquido.densidadeGCm3 * 1000, 1)
        : String(liquido.densidadeGCm3);
    setDensidadeLiquido(valor);
  }

  function selecionarDensidadeTeoricaPreset(material) {
    const valor =
      unidadeDensidade === "kg/m3"
        ? formatarNumeroLimpo(material.densidadeGCm3 * 1000, 1)
        : String(material.densidadeGCm3);
    setDensidadeTeorica(valor);
  }

  const labelUnidadeDensidade = unidadeDensidade === "kg/m3" ? "kg/m³" : "g/cm³";
  const visorPrincipal = resultado.valido
    ? formatarDensidadePrincipal(resultado.densidadeAparenteKgM3, unidadeDensidade)
    : null;

  const mostrarBarraTotal =
    resultado.valido &&
    resultado.densidadeTeoricaInformada &&
    resultado.porosidadeTotalPct >= 0 &&
    resultado.porosidadeFechadaPct >= 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* COLUNA ESQUERDA */}
      <div className="xl:col-span-7 space-y-5">
        <section className="bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Parâmetros do ensaio e líquido de imersão
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              Princípio de Arquimedes
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Líquido de imersão
              </label>
              <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setModoLiquido("agua")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoLiquido === "agua"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Água (Kell)
                </button>
                <button
                  type="button"
                  onClick={() => setModoLiquido("manual")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoLiquido === "manual"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Manual
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Unidade das massas
              </label>
              <div className="grid grid-cols-3 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                {["g", "mg", "kg"].map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnidadeMassa(u)}
                    className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                      unidadeMassa === u
                        ? tema.pillAtiva
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Unidade de densidade
              </label>
              <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => alternarUnidadeDensidade("g/cm3")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    unidadeDensidade === "g/cm3"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  g/cm³
                </button>
                <button
                  type="button"
                  onClick={() => alternarUnidadeDensidade("kg/m3")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    unidadeDensidade === "kg/m3"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  kg/m³
                </button>
              </div>
            </div>
          </div>

          {modoLiquido === "agua" ? (
            <div className="p-4 bg-slate-50 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                    Temperatura da água ({unidadeTemperatura === "K" ? "K" : "°C"})
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={temperaturaAgua}
                      onChange={(e) =>
                        setTemperaturaAgua(
                          sanitizarNumeroDecimal(e.target.value, { permitirNegativo: true })
                        )
                      }
                      placeholder="20"
                      className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                    />
                    <div className="grid grid-cols-2 p-1 rounded-full bg-slate-200/70 dark:bg-slate-800/80 shrink-0">
                      <button
                        type="button"
                        onClick={() => alternarUnidadeTemperatura("C")}
                        className={`px-3 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                          unidadeTemperatura === "C"
                            ? tema.pillAtiva
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        °C
                      </button>
                      <button
                        type="button"
                        onClick={() => alternarUnidadeTemperatura("K")}
                        className={`px-3 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                          unidadeTemperatura === "K"
                            ? tema.pillAtiva
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        K
                      </button>
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-7">
                  {infoAgua?.valido ? (
                    <div className="p-3 rounded-xl bg-white/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/8 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-[11px] font-semibold text-slate-500">
                          ρ<sub>L</sub> calculada · {infoAgua.modelo}
                        </span>
                        <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                          {infoAgua.densidadeGCm3.toFixed(6)} g/cm³
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                        {infoAgua.densidadeKgM3.toFixed(2)} kg/m³
                      </span>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-medium text-amber-800 dark:text-amber-200">
                      {infoAgua?.erro}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                  Densidade do líquido ({labelUnidadeDensidade})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={densidadeLiquido}
                  onChange={(e) => setDensidadeLiquido(sanitizarNumeroDecimal(e.target.value))}
                  placeholder={unidadeDensidade === "kg/m3" ? "789" : "0.789"}
                  className="w-full sm:max-w-xs px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-slate-400 mr-1">Líquidos:</span>
                {LIQUIDOS_IMERSAO_PRESET.map((liq) => (
                  <button
                    key={liq.nome}
                    type="button"
                    onClick={() => selecionarLiquidoPreset(liq)}
                    className={`px-3 py-1 rounded-full text-xs font-medium bg-slate-200/70 dark:bg-white/5 text-slate-600 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
                  >
                    {liq.nome}
                    {liq.densidadeGCm3 !== null ? ` (${liq.densidadeGCm3.toFixed(3)})` : ""}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs font-medium text-slate-400 mr-1">Exemplos:</span>
            {EXEMPLOS_ARQUIMEDES_PRESET.map((ex) => (
              <button
                key={ex.nome}
                type="button"
                onClick={() => aplicarExemplo(ex.nome)}
                className={`px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
              >
                {ex.nome}
              </button>
            ))}
          </div>
        </section>

        <section className="bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Pesagens da amostra (ASTM C20 / C373)
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              W ≥ D &gt; S ≥ 0
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Massa seca — D ({unidadeMassa})
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={massaSeca}
                onChange={(e) => setMassaSeca(sanitizarNumeroDecimal(e.target.value))}
                placeholder="Ex: 12.2400"
                className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Massa úmida / saturada — W ({unidadeMassa})
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={massaUmida}
                onChange={(e) => setMassaUmida(sanitizarNumeroDecimal(e.target.value))}
                placeholder="Ex: 12.5160"
                className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Massa imersa / suspensa — S ({unidadeMassa})
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={massaImersa}
                onChange={(e) => setMassaImersa(sanitizarNumeroDecimal(e.target.value))}
                placeholder="Ex: 9.0740"
                className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
              />
            </div>
          </div>

          <div className="p-4 bg-slate-50 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-500">
                Densidade teórica — ρ<sub>th</sub> ({labelUnidadeDensidade}){" "}
                <span className="font-normal text-slate-400">· opcional</span>
              </label>
              {densidadeTeorica.trim() !== "" && (
                <button
                  type="button"
                  onClick={() => setDensidadeTeorica("")}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <X className="w-3 h-3" /> Limpar
                </button>
              )}
            </div>

            <input
              type="text"
              inputMode="decimal"
              value={densidadeTeorica}
              onChange={(e) => setDensidadeTeorica(sanitizarNumeroDecimal(e.target.value))}
              placeholder={
                unidadeDensidade === "kg/m3"
                  ? "Opcional — ex: 3987 para α-Al₂O₃"
                  : "Opcional — ex: 3.987 para α-Al₂O₃"
              }
              className="w-full sm:max-w-xs px-3.5 py-2.5 text-sm font-mono font-semibold"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-400 mr-1">Referência:</span>
              {MATERIAIS_DENSIDADE_TEORICA_PRESET.map((mat) => (
                <button
                  key={mat.nome}
                  type="button"
                  onClick={() => selecionarDensidadeTeoricaPreset(mat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium bg-slate-200/70 dark:bg-white/5 text-slate-600 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
                >
                  {mat.nome} ({mat.densidadeGCm3.toFixed(3)})
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* COLUNA DIREITA: RESUMO BENTO */}
      <div className="xl:col-span-5 xl:sticky xl:top-5">
        {!resultado.valido ? (
          <div className="p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 text-sm font-medium">
            {resultado.erro}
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
                ASTM C20 · C373
              </span>
            </div>

            <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
              <span className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}>
                <span className="uppercase">Massa específica aparente</span>{" "}
                <span className="normal-case tracking-normal">(ρ<sub className="pr-0.5">b</sub>)</span>
              </span>
              <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                {visorPrincipal.principal}
                <span className="text-lg font-semibold text-slate-400 ml-1.5">
                  {visorPrincipal.unidade}
                </span>
              </div>
              <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                {visorPrincipal.secundaria}
              </div>

              <div
                className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}
              >
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    Poros. aparente (P<sub className="pr-0.5">A</sub>)
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {resultado.porosidadeAparentePct.toFixed(2)}%
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    Absorção (A)
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {resultado.absorcaoLiquidoPct.toFixed(2)}%
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    Dens. imperm. (ρ<sub className="pr-0.5">a</sub>)
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {formatarDensidade(
                      resultado.densidadeSolidoAparenteKgM3,
                      unidadeDensidade
                    )}
                  </span>
                </div>
              </div>
            </div>

            {resultado.alertas.length > 0 && (
              <div className="space-y-2">
                {resultado.alertas.map((alerta) => (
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

            <BarraProporcao
              titulo={
                mostrarBarraTotal
                  ? "Fração volumétrica total"
                  : "Fração volumétrica aparente"
              }
              segmentos={
                mostrarBarraTotal
                  ? [
                      {
                        id: "solido-denso",
                        nome: "Sólido denso",
                        pct: resultado.densificacaoPct,
                      },
                      {
                        id: "poros-fechados",
                        nome: "Poros fechados",
                        pct: resultado.porosidadeFechadaPct,
                      },
                      {
                        id: "poros-abertos",
                        nome: "Poros abertos",
                        pct: resultado.porosidadeAparentePct,
                      },
                    ]
                  : [
                      {
                        id: "porcao-impermeavel",
                        nome: "Porção impermeável",
                        pct: 100 - resultado.porosidadeAparentePct,
                      },
                      {
                        id: "poros-abertos",
                        nome: "Poros abertos",
                        pct: resultado.porosidadeAparentePct,
                      },
                    ]
              }
            />

            <div className="space-y-2 pt-2">
              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Volume exterior (V)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultado.volumeExteriorM3.toExponential(4)} m³
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultado.volumeExteriorCm3.toFixed(4)} cm³
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Volume impermeável (V<sub className="pr-0.5">imp</sub>)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultado.volumeImpermeavelM3.toExponential(4)} m³
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultado.volumeImpermeavelCm3.toFixed(4)} cm³
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Volume poros abertos (V<sub className="pr-0.5">op</sub>)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultado.volumePorosAbertosM3.toExponential(4)} m³
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultado.volumePorosAbertosCm3.toFixed(4)} cm³
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Gravidade específica aparente (T<sub className="pr-0.5">ASG</sub>)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5">
                    D / (D − S) · adimensional
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultado.densidadeRelativaAparente.toFixed(4)}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Densidade do líquido (ρ<sub className="pr-0.5">L</sub>)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {modoLiquido === "agua"
                      ? `Água · ${resultado.entradasSI.temperaturaAguaC.toFixed(2)} °C (${resultado.entradasSI.temperaturaAguaK.toFixed(2)} K)`
                      : "Líquido manual"}
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {formatarDensidade(resultado.densidadeLiquidoKgM3, unidadeDensidade)}
                </div>
              </div>

              {resultado.densidadeTeoricaInformada && (
                <>
                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Densificação (% DT)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        ρ<sub>th</sub> = {formatarDensidade(resultado.densidadeTeoricaKgM3, unidadeDensidade)}
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultado.densificacaoPct.toFixed(2)}%
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Porosidade total (P<sub className="pr-0.5">T</sub>)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">
                        1 − ρ<sub>b</sub> / ρ<sub>th</sub>
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultado.porosidadeTotalPct.toFixed(2)}%
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Porosidade fechada (P<sub className="pr-0.5">F</sub>)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">
                        P<sub>T</sub> − P<sub>A</sub>
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultado.porosidadeFechadaPct.toFixed(2)}%
                    </div>
                  </div>
                </>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
