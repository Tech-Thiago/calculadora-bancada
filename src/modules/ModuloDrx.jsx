import { memo, useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import {
  EXEMPLOS_DRX_PRESET,
  FONTES_RADIACAO_DRX,
  calcularBragg,
  calcularScherrer,
} from "../utils/calculoDrx";
import InputStepper from "../components/InputStepper";
import MenuExemplos from "../components/MenuExemplos";
import { TEMAS_MODULO } from "../utils/temaModulos";
import { sanitizarNumeroDecimal } from "../utils/numeroInput";
import { fmtNum } from "../components/formatacaoUI";
import { pillAtivaClaro, PILL_INATIVA_CLARO, TRILHO_PILL_CLARO } from "../components/temaClaroUI";

const tema = TEMAS_MODULO.drx;

const MODOS = [
  { id: "bragg_direto", label: "Bragg (2θ → d)" },
  { id: "bragg_inverso", label: "Bragg Inverso (d → 2θ)" },
  { id: "scherrer", label: "Scherrer (Cristalito)" },
];

const LISTA_FONTES = Object.values(FONTES_RADIACAO_DRX);
const CHIPS_FATOR_K = ["0.89", "0.90", "0.94"];

function renderNomeFonte(id) {
  if (id === "cu_ka1") {
    return (
      <>
        Cu Kα<sub className="pr-0.5">1</sub>
      </>
    );
  }
  if (id === "co_ka1") {
    return (
      <>
        Co Kα<sub className="pr-0.5">1</sub>
      </>
    );
  }
  if (id === "mo_ka1") {
    return (
      <>
        Mo Kα<sub className="pr-0.5">1</sub>
      </>
    );
  }
  return FONTES_RADIACAO_DRX[id]?.nome || id;
}

function ModuloDrx() {
  const init = EXEMPLOS_DRX_PRESET[0];

  const [modoModulo, setModoModulo] = useState(init.modoModulo);
  const [fonteRadiacao, setFonteRadiacao] = useState(init.fonteRadiacao);
  const [lambdaManual, setLambdaManual] = useState(init.lambdaManual);
  const [unidadeLambda, setUnidadeLambda] = useState(init.unidadeLambda);

  const [doisTheta, setDoisTheta] = useState(init.doisTheta);
  const [espacamentoD, setEspacamentoD] = useState(init.espacamentoD);
  const [unidadeD, setUnidadeD] = useState(init.unidadeD);
  const [ordemN, setOrdemN] = useState(init.ordemN);

  const [fwhmObs, setFwhmObs] = useState(init.fwhmObs);
  const [fwhmInst, setFwhmInst] = useState(init.fwhmInst);
  const [unidadeFwhm, setUnidadeFwhm] = useState(init.unidadeFwhm);
  const [modeloCorrecao, setModeloCorrecao] = useState(init.modeloCorrecao);
  const [fatorFormaK, setFatorFormaK] = useState(init.fatorFormaK);

  const resultadoBragg = useMemo(() => {
    if (modoModulo !== "bragg_direto" && modoModulo !== "bragg_inverso") return null;
    return calcularBragg({
      modo: modoModulo === "bragg_direto" ? "direto" : "inverso",
      doisTheta,
      espacamentoD,
      unidadeD,
      ordemN,
      fonteRadiacao,
      lambdaManual,
      unidadeLambda,
    });
  }, [
    modoModulo,
    doisTheta,
    espacamentoD,
    unidadeD,
    ordemN,
    fonteRadiacao,
    lambdaManual,
    unidadeLambda,
  ]);

  const resultadoScherrer = useMemo(() => {
    if (modoModulo !== "scherrer") return null;
    return calcularScherrer({
      doisTheta,
      fwhmObs,
      fwhmInst,
      unidadeFwhm,
      modeloCorrecao,
      fatorFormaK,
      fonteRadiacao,
      lambdaManual,
      unidadeLambda,
    });
  }, [
    modoModulo,
    doisTheta,
    fwhmObs,
    fwhmInst,
    unidadeFwhm,
    modeloCorrecao,
    fatorFormaK,
    fonteRadiacao,
    lambdaManual,
    unidadeLambda,
  ]);

  const resultadoAtivo = modoModulo === "scherrer" ? resultadoScherrer : resultadoBragg;
  const fonteSelecionada = FONTES_RADIACAO_DRX[fonteRadiacao];

  function aplicarExemplo(nome) {
    const ex = EXEMPLOS_DRX_PRESET.find((p) => p.nome === nome);
    if (!ex) return;
    setModoModulo(ex.modoModulo);
    setFonteRadiacao(ex.fonteRadiacao);
    setLambdaManual(ex.lambdaManual);
    setUnidadeLambda(ex.unidadeLambda);
    setDoisTheta(ex.doisTheta);
    setEspacamentoD(ex.espacamentoD);
    setUnidadeD(ex.unidadeD);
    setOrdemN(ex.ordemN);
    setFwhmObs(ex.fwhmObs);
    setFwhmInst(ex.fwhmInst);
    setUnidadeFwhm(ex.unidadeFwhm);
    setModeloCorrecao(ex.modeloCorrecao);
    setFatorFormaK(ex.fatorFormaK);
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* COLUNA ESQUERDA */}
      <div className="xl:col-span-7 space-y-5">
        <section className="bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Modo de análise e fonte de raios X
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <MenuExemplos
                itens={EXEMPLOS_DRX_PRESET.map((ex) => ({
                  id: ex.nome,
                  titulo: ex.nome,
                  descricao:
                    ex.modoModulo === "scherrer"
                      ? `Scherrer · 2θ=${ex.doisTheta.replace(".", ",")}° · FWHM=${ex.fwhmObs.replace(".", ",")}°`
                      : `Bragg · 2θ=${ex.doisTheta.replace(".", ",")}° · d=${ex.espacamentoD.replace(".", ",")} Å`,
                  onSelect: () => aplicarExemplo(ex.nome),
                }))}
              />
              <span className="text-[11px] font-mono text-slate-400">
                n·λ = 2d·sen(θ)
              </span>
            </div>
          </div>

          <div className={`grid grid-cols-1 sm:grid-cols-3 p-1 rounded-2xl sm:rounded-full gap-1 sm:gap-0 ${TRILHO_PILL_CLARO}`}>
            {MODOS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModoModulo(m.id)}
                className={`py-2 px-2 text-xs font-bold rounded-full transition cursor-pointer ${
                  modoModulo === m.id
                    ? pillAtivaClaro(tema)
                    : PILL_INATIVA_CLARO
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-500">
                Radiação incidente (λ)
              </label>
              {fonteSelecionada?.lambdaA !== null && (
                <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                  λ = {fonteSelecionada.lambdaA} Å ({fonteSelecionada.lambdaNm} nm) ·{" "}
                  {fonteSelecionada.detalhe}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {LISTA_FONTES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFonteRadiacao(f.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    fonteRadiacao === f.id
                      ? tema.pillSubmodoAtiva
                      : `bg-slate-100 dark:bg-white/5 border border-slate-300/80 dark:border-transparent text-slate-700 dark:text-slate-300 ${tema.chipHover}`
                  }`}
                >
                  {renderNomeFonte(f.id)}
                </button>
              ))}
            </div>

            {fonteRadiacao === "manual" && (
              <div className="p-4 bg-slate-50 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-8">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                    Comprimento de onda — λ ({unidadeLambda === "A" ? "Å" : "nm"})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={lambdaManual}
                    onChange={(e) => setLambdaManual(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="Ex: 1.5406"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                    Unidade de λ
                  </label>
                  <div className={`grid grid-cols-2 p-1 rounded-full ${TRILHO_PILL_CLARO}`}>
                    {[
                      { id: "A", label: "Å" },
                      { id: "nm", label: "nm" },
                    ].map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setUnidadeLambda(u.id)}
                        className={`py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                          unidadeLambda === u.id
                            ? pillAtivaClaro(tema)
                            : PILL_INATIVA_CLARO
                        }`}
                      >
                        {u.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {modoModulo === "bragg_direto" && (
          <section className="bg-white p-6 space-y-5">
            <h3 className="text-sm font-bold text-slate-900">
              Lei de Bragg — Cálculo de d<sub className="pr-0.5">hkl</sub>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Ângulo de difração — 2θ (°)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={doisTheta}
                  onChange={(e) => setDoisTheta(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 28.443"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Ordem de difração (n)
                </label>
                <InputStepper
                  value={ordemN}
                  onChange={setOrdemN}
                  step={1}
                  min={1}
                  apenasInteiro
                  ariaLabel="Ordem de difração (n)"
                />
              </div>
            </div>
          </section>
        )}

        {modoModulo === "bragg_inverso" && (
          <section className="bg-white p-6 space-y-5">
            <h3 className="text-sm font-bold text-slate-900">
              Lei de Bragg Inversa — Cálculo de 2θ
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-5">
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Espaçamento — d<sub className="pr-0.5">hkl</sub> ({unidadeD === "A" ? "Å" : unidadeD})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={espacamentoD}
                  onChange={(e) => setEspacamentoD(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 2.0268"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Unidade de d<sub className="pr-0.5">hkl</sub>
                </label>
                <div className={`grid grid-cols-3 p-1 rounded-full ${TRILHO_PILL_CLARO}`}>
                  {[
                    { id: "A", label: "Å" },
                    { id: "nm", label: "nm" },
                    { id: "pm", label: "pm" },
                  ].map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setUnidadeD(u.id)}
                      className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                        unidadeD === u.id
                          ? pillAtivaClaro(tema)
                          : PILL_INATIVA_CLARO
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Ordem (n)
                </label>
                <InputStepper
                  value={ordemN}
                  onChange={setOrdemN}
                  step={1}
                  min={1}
                  apenasInteiro
                  ariaLabel="Ordem de difração (n)"
                />
              </div>
            </div>
          </section>
        )}

        {modoModulo === "scherrer" && (
          <section className="bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Equação de Scherrer — Tamanho de cristalito
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                D = K·λ / (β·cos θ)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Posição do pico — 2θ (°)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={doisTheta}
                  onChange={(e) => setDoisTheta(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 36.25"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Unidade da largura (FWHM)
                </label>
                <div className={`grid grid-cols-2 p-1 rounded-full ${TRILHO_PILL_CLARO}`}>
                  {[
                    { id: "graus", label: "Graus (°)" },
                    { id: "rad", label: "Radianos (rad)" },
                  ].map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setUnidadeFwhm(u.id)}
                      className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                        unidadeFwhm === u.id
                          ? pillAtivaClaro(tema)
                          : PILL_INATIVA_CLARO
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  FWHM observado — β<sub className="pr-0.5">obs</sub> (
                  {unidadeFwhm === "graus" ? "°" : "rad"})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={fwhmObs}
                  onChange={(e) => setFwhmObs(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 0.45"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  FWHM instrumental — β<sub className="pr-0.5">inst</sub> (
                  {unidadeFwhm === "graus" ? "°" : "rad"}){" "}
                  <span className="font-normal text-slate-400">· opcional</span>
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={fwhmInst}
                  onChange={(e) => setFwhmInst(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="0 (sem correção)"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Modelo de subtração instrumental
                </label>
                <div className={`grid grid-cols-2 p-1 rounded-full ${TRILHO_PILL_CLARO}`}>
                  {[
                    { id: "gaussiana", label: "Gaussiana" },
                    { id: "lorentziana", label: "Lorentziana" },
                  ].map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setModeloCorrecao(mod.id)}
                      className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                        modeloCorrecao === mod.id
                          ? pillAtivaClaro(tema)
                          : PILL_INATIVA_CLARO
                      }`}
                    >
                      {mod.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Fator de forma (K)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={fatorFormaK}
                  onChange={(e) => setFatorFormaK(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="0.90"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {CHIPS_FATOR_K.map((kVal) => (
                    <button
                      key={kVal}
                      type="button"
                      onClick={() => setFatorFormaK(kVal)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-slate-100 dark:bg-white/5 border border-slate-300/80 dark:border-transparent text-slate-700 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
                    >
                      K = {kVal}
                    </button>
                  ))}
                </div>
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
                Bragg · Scherrer
              </span>
            </div>

            {modoModulo !== "scherrer" && resultadoBragg && (
              <>
                <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
                  {resultadoBragg.modo === "direto" ? (
                    <>
                      <span
                        className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}
                      >
                        <span className="uppercase">Espaçamento interplanar</span>{" "}
                        <span className="normal-case tracking-normal">
                          (d<sub className="pr-0.5">hkl</sub>)
                        </span>
                      </span>
                      <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                        {fmtNum(resultadoBragg.espacamentoDA, 4)}
                        <span className="text-lg font-semibold text-slate-400 ml-1.5">Å</span>
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                        {fmtNum(resultadoBragg.espacamentoDNm, 5)} nm ·{" "}
                        {fmtNum(resultadoBragg.espacamentoDPm, 2)} pm
                      </div>
                    </>
                  ) : (
                    <>
                      <span
                        className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}
                      >
                        <span className="uppercase">Ângulo de difração</span>{" "}
                        <span className="normal-case tracking-normal">(2θ)</span>
                      </span>
                      <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                        {fmtNum(resultadoBragg.doisThetaGraus, 3)}
                        <span className="text-lg font-semibold text-slate-400 ml-1">°</span>
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                        θ = {fmtNum(resultadoBragg.thetaGraus, 3)}° · d ={" "}
                        {fmtNum(resultadoBragg.espacamentoDA, 4)} Å
                      </div>
                    </>
                  )}

                  <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Ângulo (θ)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {fmtNum(resultadoBragg.thetaGraus, 3)}°
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Vetor (q)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {fmtNum(resultadoBragg.vetorEspalhamentoAInv, 3)} Å⁻¹
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Radiação (λ)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {fmtNum(resultadoBragg.lambdaA, 4)} Å
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Vetor de espalhamento (q)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {fmtNum(resultadoBragg.vetorEspalhamentoNmInv, 2)} nm⁻¹
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {fmtNum(resultadoBragg.vetorEspalhamentoAInv, 4)} Å⁻¹
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 space-y-2">
                    <div className="text-sm font-bold text-slate-900">
                      Posição 2θ equivalente por radiação (n = {resultadoBragg.ordemN})
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {["cu_ka1", "co_ka1", "mo_ka1"].map((chave) => {
                        const ang = resultadoBragg.equivalentesRadiacao[chave];
                        return (
                          <div
                            key={chave}
                            className="p-2.5 rounded-xl bg-white/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/8"
                          >
                            <span className="block text-[11px] font-medium text-slate-500">
                              {renderNomeFonte(chave)}
                            </span>
                            <span className={`font-mono text-sm font-bold tabular-nums ${tema.valorItem}`}>
                              {ang !== null ? `${fmtNum(ang, 2)}°` : "—"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}

            {modoModulo === "scherrer" && resultadoScherrer && (
              <>
                <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
                  <span
                    className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}
                  >
                    <span className="uppercase">Tamanho de cristalito</span>{" "}
                    <span className="normal-case tracking-normal">(D)</span>
                  </span>
                  <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                    {fmtNum(resultadoScherrer.tamanhoNm, 2)}
                    <span className="text-lg font-semibold text-slate-400 ml-1.5">nm</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                    {fmtNum(resultadoScherrer.tamanhoA, 1)} Å ·{" "}
                    {fmtNum(resultadoScherrer.tamanhoUm, 4)} µm
                  </div>

                  <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        FWHM efet. (β<sub className="pr-0.5">ef</sub>)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {fmtNum(resultadoScherrer.fwhmEfetivaGraus, 3)}°
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Espaçamento (d<sub className="pr-0.5">hkl</sub>)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {fmtNum(resultadoScherrer.espacamentoDA, 4)} Å
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Fator (K)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {fmtNum(resultadoScherrer.fatorFormaK, 2)}
                      </span>
                    </div>
                  </div>
                </div>

                {resultadoScherrer.alertas.length > 0 && (
                  <div className="space-y-2">
                    {resultadoScherrer.alertas.map((alerta) => (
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

                <div className="space-y-2 pt-2">
                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Largura efetiva (β<sub className="pr-0.5">ef</sub>)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {fmtNum(resultadoScherrer.fwhmEfetivaRad, 5)} rad · correção{" "}
                        {resultadoScherrer.modeloCorrecao}
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {fmtNum(resultadoScherrer.fwhmEfetivaGraus, 4)}°
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Espaçamento interplanar auxiliar (d<sub className="pr-0.5">hkl</sub>)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {fmtNum(resultadoScherrer.espacamentoDNm, 5)} nm · 2θ ={" "}
                        {fmtNum(resultadoScherrer.doisThetaGraus, 2)}°
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {fmtNum(resultadoScherrer.espacamentoDA, 4)} Å
                    </div>
                  </div>
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

export default memo(ModuloDrx);
