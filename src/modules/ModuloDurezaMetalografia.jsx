import { useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import {
  EXEMPLOS_BRINELL_PRESET,
  EXEMPLOS_GRAO_PRESET,
  EXEMPLOS_VICKERS_PRESET,
  calcularBrinell,
  calcularTamanhoGraoASTM,
  calcularVickers,
  converterDurezaASTM,
} from "../utils/calculoDurezaMetalografia";
import { TEMAS_MODULO } from "../utils/temaModulos";
import { sanitizarNumeroDecimal } from "../utils/numeroInput";

const tema = TEMAS_MODULO.dureza;

const SUBMODOS = [
  { id: "vickers", label: "Vickers (HV)" },
  { id: "brinell", label: "Brinell (HBW)" },
  { id: "e140", label: "Conversor E140" },
  { id: "grao", label: "Grão ASTM E112" },
];

const CHIPS_E140 = [
  { label: "60 HRC", escala: "HRC", valor: "60" },
  { label: "40 HRC", escala: "HRC", valor: "40" },
  { label: "80 HRB", escala: "HRB", valor: "80" },
  { label: "350 HV", escala: "HV", valor: "350" },
  { label: "300 HBW", escala: "HBW", valor: "300" },
];

const CHIPS_ESFERA_BRINELL = ["2.5", "5", "10"];

export default function ModuloDurezaMetalografia() {
  const [submodo, setSubmodo] = useState("vickers");

  // Vickers
  const vickersInit = EXEMPLOS_VICKERS_PRESET[0];
  const [cargaVickers, setCargaVickers] = useState(vickersInit.carga);
  const [unidadeCargaVickers, setUnidadeCargaVickers] = useState(vickersInit.unidadeCarga);
  const [d1Vickers, setD1Vickers] = useState(vickersInit.d1);
  const [d2Vickers, setD2Vickers] = useState(vickersInit.d2);
  const [unidadeDiagVickers, setUnidadeDiagVickers] = useState(vickersInit.unidadeDiagonal);

  // Brinell
  const brinellInit = EXEMPLOS_BRINELL_PRESET[0];
  const [cargaBrinell, setCargaBrinell] = useState(brinellInit.carga);
  const [unidadeCargaBrinell, setUnidadeCargaBrinell] = useState(brinellInit.unidadeCarga);
  const [diametroEsfera, setDiametroEsfera] = useState(brinellInit.diametroEsfera);
  const [diametroImpressao, setDiametroImpressao] = useState(brinellInit.diametroImpressao);

  // Conversor E140
  const [escalaE140, setEscalaE140] = useState("HRC");
  const [valorE140, setValorE140] = useState("40");

  // Grão ASTM E112
  const graoInit = EXEMPLOS_GRAO_PRESET[0];
  const [modoGrao, setModoGrao] = useState(graoInit.modo);
  const [densidadeGraos, setDensidadeGraos] = useState(graoInit.densidadeGraos);
  const [unidadeDensidadeGrao, setUnidadeDensidadeGrao] = useState(graoInit.unidadeDensidade);
  const [submodoIntercepto, setSubmodoIntercepto] = useState(graoInit.submodoIntercepto);
  const [interceptoMedio, setInterceptoMedio] = useState(graoInit.interceptoMedio);
  const [unidadeIntercepto, setUnidadeIntercepto] = useState(graoInit.unidadeIntercepto);
  const [comprimentoLinhaMm, setComprimentoLinhaMm] = useState(graoInit.comprimentoLinhaMm);
  const [aumento, setAumento] = useState(graoInit.aumento);
  const [numeroInterceptos, setNumeroInterceptos] = useState(graoInit.numeroInterceptos);

  const resultadoVickers = useMemo(() => {
    if (submodo !== "vickers") return null;
    return calcularVickers({
      carga: cargaVickers,
      unidadeCarga: unidadeCargaVickers,
      d1: d1Vickers,
      d2: d2Vickers,
      unidadeDiagonal: unidadeDiagVickers,
    });
  }, [submodo, cargaVickers, unidadeCargaVickers, d1Vickers, d2Vickers, unidadeDiagVickers]);

  const resultadoBrinell = useMemo(() => {
    if (submodo !== "brinell") return null;
    return calcularBrinell({
      carga: cargaBrinell,
      unidadeCarga: unidadeCargaBrinell,
      diametroEsfera,
      diametroImpressao,
    });
  }, [submodo, cargaBrinell, unidadeCargaBrinell, diametroEsfera, diametroImpressao]);

  const resultadoE140 = useMemo(() => {
    if (submodo !== "e140") return null;
    return converterDurezaASTM({
      escala: escalaE140,
      valor: valorE140,
    });
  }, [submodo, escalaE140, valorE140]);

  const resultadoGrao = useMemo(() => {
    if (submodo !== "grao") return null;
    return calcularTamanhoGraoASTM({
      modo: modoGrao,
      densidadeGraos,
      unidadeDensidade: unidadeDensidadeGrao,
      submodoIntercepto,
      interceptoMedio,
      unidadeIntercepto,
      comprimentoLinhaMm,
      aumento,
      numeroInterceptos,
    });
  }, [
    submodo,
    modoGrao,
    densidadeGraos,
    unidadeDensidadeGrao,
    submodoIntercepto,
    interceptoMedio,
    unidadeIntercepto,
    comprimentoLinhaMm,
    aumento,
    numeroInterceptos,
  ]);

  const resultadoAtivo =
    submodo === "vickers"
      ? resultadoVickers
      : submodo === "brinell"
        ? resultadoBrinell
        : submodo === "e140"
          ? resultadoE140
          : resultadoGrao;

  function aplicarExemploVickers(nome) {
    const ex = EXEMPLOS_VICKERS_PRESET.find((p) => p.nome === nome);
    if (!ex) return;
    setCargaVickers(ex.carga);
    setUnidadeCargaVickers(ex.unidadeCarga);
    setD1Vickers(ex.d1);
    setD2Vickers(ex.d2);
    setUnidadeDiagVickers(ex.unidadeDiagonal);
  }

  function aplicarExemploBrinell(nome) {
    const ex = EXEMPLOS_BRINELL_PRESET.find((p) => p.nome === nome);
    if (!ex) return;
    setCargaBrinell(ex.carga);
    setUnidadeCargaBrinell(ex.unidadeCarga);
    setDiametroEsfera(ex.diametroEsfera);
    setDiametroImpressao(ex.diametroImpressao);
  }

  function aplicarExemploGrao(nome) {
    const ex = EXEMPLOS_GRAO_PRESET.find((p) => p.nome === nome);
    if (!ex) return;
    setModoGrao(ex.modo);
    setDensidadeGraos(ex.densidadeGraos);
    setUnidadeDensidadeGrao(ex.unidadeDensidade);
    setSubmodoIntercepto(ex.submodoIntercepto);
    setInterceptoMedio(ex.interceptoMedio);
    setUnidadeIntercepto(ex.unidadeIntercepto);
    setComprimentoLinhaMm(ex.comprimentoLinhaMm);
    setAumento(ex.aumento);
    setNumeroInterceptos(ex.numeroInterceptos);
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* COLUNA ESQUERDA */}
      <div className="xl:col-span-7 space-y-5">
        <section className="bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Ensaio / método metalográfico
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              ASTM E92 · E10 · E140 · E112
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 p-1 rounded-2xl sm:rounded-full bg-slate-100 dark:bg-slate-800/80 gap-1 sm:gap-0">
            {SUBMODOS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubmodo(item.id)}
                className={`py-2 px-2 text-xs font-bold rounded-full transition cursor-pointer ${
                  submodo === item.id
                    ? tema.pillAtiva
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        {submodo === "vickers" && (
          <section className="bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Dureza Vickers (ASTM E92 / E384)
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                136° pirâmide diamante
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-semibold text-slate-500">
                    Carga aplicada ({unidadeCargaVickers})
                  </label>
                  <div className="grid grid-cols-3 p-0.5 rounded-full bg-slate-100 dark:bg-slate-800/80">
                    {["kgf", "gf", "N"].map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnidadeCargaVickers(u)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition cursor-pointer ${
                          unidadeCargaVickers === u
                            ? tema.pillAtiva
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={cargaVickers}
                  onChange={(e) => setCargaVickers(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 10"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Unidade das diagonais
                </label>
                <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                  {[
                    { id: "um", label: "µm" },
                    { id: "mm", label: "mm" },
                  ].map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setUnidadeDiagVickers(u.id)}
                      className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                        unidadeDiagVickers === u.id
                          ? tema.pillAtiva
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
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
                  Diagonal 1 — d<sub className="pr-0.5">1</sub> (
                  {unidadeDiagVickers === "um" ? "µm" : "mm"})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={d1Vickers}
                  onChange={(e) => setD1Vickers(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 185"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Diagonal 2 — d<sub className="pr-0.5">2</sub> (
                  {unidadeDiagVickers === "um" ? "µm" : "mm"})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={d2Vickers}
                  onChange={(e) => setD2Vickers(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 188"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs font-medium text-slate-400 mr-1">Exemplos:</span>
              {EXEMPLOS_VICKERS_PRESET.map((ex) => (
                <button
                  key={ex.nome}
                  type="button"
                  onClick={() => aplicarExemploVickers(ex.nome)}
                  className={`px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
                >
                  {ex.nome}
                </button>
              ))}
            </div>
          </section>
        )}

        {submodo === "brinell" && (
          <section className="bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Dureza Brinell (ASTM E10)
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                0,24 ≤ d/D ≤ 0,60
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-semibold text-slate-500">
                    Carga ({unidadeCargaBrinell})
                  </label>
                  <div className="grid grid-cols-2 p-0.5 rounded-full bg-slate-100 dark:bg-slate-800/80">
                    {["kgf", "N"].map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnidadeCargaBrinell(u)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition cursor-pointer ${
                          unidadeCargaBrinell === u
                            ? tema.pillAtiva
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={cargaBrinell}
                  onChange={(e) => setCargaBrinell(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 3000"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Diâmetro da esfera — D (mm)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={diametroEsfera}
                  onChange={(e) => setDiametroEsfera(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 10"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {CHIPS_ESFERA_BRINELL.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDiametroEsfera(val)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
                    >
                      {val} mm
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Diâmetro impressão — d (mm)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={diametroImpressao}
                  onChange={(e) => setDiametroImpressao(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 3.60"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs font-medium text-slate-400 mr-1">Exemplos:</span>
              {EXEMPLOS_BRINELL_PRESET.map((ex) => (
                <button
                  key={ex.nome}
                  type="button"
                  onClick={() => aplicarExemploBrinell(ex.nome)}
                  className={`px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
                >
                  {ex.nome}
                </button>
              ))}
            </div>
          </section>
        )}

        {submodo === "e140" && (
          <section className="bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Conversor de Dureza (ASTM E140)
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                Aços não austeníticos
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Escala de origem
                </label>
                <div className="grid grid-cols-4 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                  {["HRC", "HRB", "HV", "HBW"].map((esc) => (
                    <button
                      key={esc}
                      type="button"
                      onClick={() => setEscalaE140(esc)}
                      className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                        escalaE140 === esc
                          ? tema.pillAtiva
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      {esc}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  Valor medido ({escalaE140})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={valorE140}
                  onChange={(e) => setValorE140(sanitizarNumeroDecimal(e.target.value))}
                  placeholder="Ex: 40"
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs font-medium text-slate-400 mr-1">Exemplos:</span>
              {CHIPS_E140.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => {
                    setEscalaE140(c.escala);
                    setValorE140(c.valor);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </section>
        )}

        {submodo === "grao" && (
          <section className="bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Tamanho de Grão (ASTM E112)
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                G = 1 + log₂(N<sub className="pr-0.5">100</sub>)
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Método de determinação
              </label>
              <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setModoGrao("planimetrico")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoGrao === "planimetrico"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Planimétrico (Jeffries)
                </button>
                <button
                  type="button"
                  onClick={() => setModoGrao("intercepto")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoGrao === "intercepto"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Intercepto (Heyn)
                </button>
              </div>
            </div>

            {modoGrao === "planimetrico" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Densidade de grãos (
                    {unidadeDensidadeGrao === "graos/mm2" ? (
                      <>
                        N<sub className="pr-0.5">A</sub>
                      </>
                    ) : (
                      <>
                        N<sub className="pr-0.5">100</sub>
                      </>
                    )}
                    )
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={densidadeGraos}
                    onChange={(e) => setDensidadeGraos(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="Ex: 2000"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Unidade da contagem
                  </label>
                  <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                    <button
                      type="button"
                      onClick={() => setUnidadeDensidadeGrao("graos/mm2")}
                      className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                        unidadeDensidadeGrao === "graos/mm2"
                          ? tema.pillAtiva
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      grãos/mm²
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnidadeDensidadeGrao("graos/pol2_100x")}
                      className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                        unidadeDensidadeGrao === "graos/pol2_100x"
                          ? tema.pillAtiva
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      grãos/pol² (100×)
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                  <button
                    type="button"
                    onClick={() => setSubmodoIntercepto("direto")}
                    className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                      submodoIntercepto === "direto"
                        ? tema.pillAtiva
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    Direto (ℓ̄)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmodoIntercepto("contagem")}
                    className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                      submodoIntercepto === "contagem"
                        ? tema.pillAtiva
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    Contagem na micrografia (L, M, P)
                  </button>
                </div>

                {submodoIntercepto === "direto" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">
                        Intercepto linear médio — ℓ̄ ({unidadeIntercepto === "um" ? "µm" : "mm"})
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={interceptoMedio}
                        onChange={(e) => setInterceptoMedio(sanitizarNumeroDecimal(e.target.value))}
                        placeholder="Ex: 40"
                        className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">
                        Unidade de ℓ̄
                      </label>
                      <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                        {[
                          { id: "um", label: "µm" },
                          { id: "mm", label: "mm" },
                        ].map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => setUnidadeIntercepto(u.id)}
                            className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                              unidadeIntercepto === u.id
                                ? tema.pillAtiva
                                : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                            }`}
                          >
                            {u.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">
                        Comprimento de linha — L (mm)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={comprimentoLinhaMm}
                        onChange={(e) =>
                          setComprimentoLinhaMm(sanitizarNumeroDecimal(e.target.value))
                        }
                        placeholder="Ex: 500"
                        className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">
                        Aumento — M (×)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={aumento}
                        onChange={(e) => setAumento(sanitizarNumeroDecimal(e.target.value))}
                        placeholder="Ex: 200"
                        className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2">
                        Interceptos contados — P
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={numeroInterceptos}
                        onChange={(e) =>
                          setNumeroInterceptos(sanitizarNumeroDecimal(e.target.value))
                        }
                        placeholder="Ex: 80"
                        className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs font-medium text-slate-400 mr-1">Exemplos:</span>
              {EXEMPLOS_GRAO_PRESET.map((ex) => (
                <button
                  key={ex.nome}
                  type="button"
                  onClick={() => aplicarExemploGrao(ex.nome)}
                  className={`px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 transition cursor-pointer ${tema.chipHover}`}
                >
                  {ex.nome}
                </button>
              ))}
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
                ASTM E140 · E112
              </span>
            </div>

            {submodo === "vickers" && resultadoVickers && (
              <>
                <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
                  <span
                    className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}
                  >
                    <span className="uppercase">Dureza Vickers</span>{" "}
                    <span className="normal-case tracking-normal">(HV)</span>
                  </span>
                  <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                    {resultadoVickers.hv.toFixed(1)}
                    <span className="text-lg font-semibold text-slate-400 ml-1.5">HV</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                    {resultadoVickers.durezaMPa.toFixed(0)} MPa ·{" "}
                    {resultadoVickers.durezaGPa.toFixed(2)} GPa
                  </div>

                  <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Diag. média (d)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoVickers.diagonalMediaUm.toFixed(1)} µm
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Assimetria
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoVickers.assimetriaPct.toFixed(2)}%
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Espessura mín. (t<sub className="pr-0.5">mín</sub>)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoVickers.espessuraMinimaMm.toFixed(3)} mm
                      </span>
                    </div>
                  </div>
                </div>

                {resultadoVickers.alertas.length > 0 && (
                  <div className="space-y-2">
                    {resultadoVickers.alertas.map((alerta) => (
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
                        Carga aplicada (F)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {resultadoVickers.cargaN.toFixed(2)} N
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultadoVickers.cargaKgf.toFixed(3)} kgf
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Profundidade da indentação (h)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {resultadoVickers.profundidadeMm.toFixed(4)} mm · d ={" "}
                        {resultadoVickers.diagonalMediaMm.toFixed(4)} mm
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultadoVickers.profundidadeUm.toFixed(2)} µm
                    </div>
                  </div>

                  {resultadoVickers.conversaoE140 && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900">
                          Equivalência ASTM E140 (aços)
                        </div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                          {resultadoVickers.conversaoE140.hrc !== null &&
                            `${resultadoVickers.conversaoE140.hrc.toFixed(1)} HRC · `}
                          {resultadoVickers.conversaoE140.hrb !== null &&
                            `${resultadoVickers.conversaoE140.hrb.toFixed(1)} HRB · `}
                          {resultadoVickers.conversaoE140.hbw !== null &&
                            `${resultadoVickers.conversaoE140.hbw.toFixed(0)} HBW`}
                        </div>
                      </div>
                      <div className={`font-mono text-sm font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                        {resultadoVickers.conversaoE140.utsEstimadaMPa !== null
                          ? `~${resultadoVickers.conversaoE140.utsEstimadaMPa.toFixed(0)} MPa`
                          : "—"}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {submodo === "brinell" && resultadoBrinell && (
              <>
                <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
                  <span
                    className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}
                  >
                    <span className="uppercase">Dureza Brinell</span>{" "}
                    <span className="normal-case tracking-normal">(HBW)</span>
                  </span>
                  <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                    {resultadoBrinell.hbw.toFixed(1)}
                    <span className="text-lg font-semibold text-slate-400 ml-1.5">HBW</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                    {resultadoBrinell.durezaMPa.toFixed(0)} MPa ·{" "}
                    {resultadoBrinell.durezaGPa.toFixed(2)} GPa
                  </div>

                  <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Razão (d/D)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoBrinell.razaoImpressao.toFixed(3)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Fator K (F/D²)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoBrinell.fatorCargaK.toFixed(1)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Espessura mín. (t<sub className="pr-0.5">mín</sub>)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoBrinell.espessuraMinimaMm.toFixed(2)} mm
                      </span>
                    </div>
                  </div>
                </div>

                {resultadoBrinell.alertas.length > 0 && (
                  <div className="space-y-2">
                    {resultadoBrinell.alertas.map((alerta) => (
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
                        Carga aplicada (F)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {resultadoBrinell.cargaN.toFixed(1)} N
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultadoBrinell.cargaKgf.toFixed(1)} kgf
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Profundidade da calota (h)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        Esfera D = {resultadoBrinell.diametroEsferaMm} mm · d ={" "}
                        {resultadoBrinell.diametroImpressaoMm} mm
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultadoBrinell.profundidadeMm.toFixed(4)} mm
                    </div>
                  </div>

                  {resultadoBrinell.conversaoE140 && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900">
                          Equivalência ASTM E140 (aços)
                        </div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                          {resultadoBrinell.conversaoE140.hv.toFixed(0)} HV
                          {resultadoBrinell.conversaoE140.hrc !== null &&
                            ` · ${resultadoBrinell.conversaoE140.hrc.toFixed(1)} HRC`}
                          {resultadoBrinell.conversaoE140.hrb !== null &&
                            ` · ${resultadoBrinell.conversaoE140.hrb.toFixed(1)} HRB`}
                        </div>
                      </div>
                      <div className={`font-mono text-sm font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                        ~{resultadoBrinell.conversaoE140.utsEstimadaMPa.toFixed(0)} MPa UTS
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {submodo === "e140" && resultadoE140 && (
              <>
                <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
                  <span
                    className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}
                  >
                    <span className="uppercase">Dureza Vickers equivalente</span>{" "}
                    <span className="normal-case tracking-normal">(HV)</span>
                  </span>
                  <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                    {resultadoE140.hv.toFixed(1)}
                    <span className="text-lg font-semibold text-slate-400 ml-1.5">HV</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                    Origem: {resultadoE140.valorOrigem} {resultadoE140.escalaOrigem}
                  </div>

                  <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">HRC</span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoE140.hrc !== null ? resultadoE140.hrc.toFixed(1) : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">HRB</span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoE140.hrb !== null ? resultadoE140.hrb.toFixed(1) : "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">HBW</span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoE140.hbw !== null ? resultadoE140.hbw.toFixed(1) : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                {resultadoE140.alertas.length > 0 && (
                  <div className="space-y-2">
                    {resultadoE140.alertas.map((alerta) => (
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
                        Resistência à tração estimada (UTS)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">
                        Aprox. 3,45 × HBW (aços carbono/baixa liga)
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultadoE140.utsEstimadaMPa !== null
                        ? `~${resultadoE140.utsEstimadaMPa.toFixed(0)} MPa`
                        : "—"}
                    </div>
                  </div>
                </div>
              </>
            )}

            {submodo === "grao" && resultadoGrao && (
              <>
                <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
                  <span
                    className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}
                  >
                    <span className="uppercase">Número de grão ASTM</span>{" "}
                    <span className="normal-case tracking-normal">(G)</span>
                  </span>
                  <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                    {resultadoGrao.numeroASTM.toFixed(2)}
                    <span className="text-lg font-semibold text-slate-400 ml-1.5">ASTM</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                    Método:{" "}
                    {resultadoGrao.modo === "planimetrico"
                      ? "Planimétrico (Jeffries)"
                      : "Intercepto linear (Heyn)"}
                  </div>

                  <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Densidade (N<sub className="pr-0.5">A</sub>)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoGrao.nAMm2.toFixed(1)} /mm²
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Diâm. eq. (d<sub className="pr-0.5">eq</sub>)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoGrao.diametroEquivalenteUm.toFixed(1)} µm
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-medium text-slate-500">
                        Área média (Ā)
                      </span>
                      <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                        {resultadoGrao.areaMediaGraoUm2.toFixed(0)} µm²
                      </span>
                    </div>
                  </div>
                </div>

                {resultadoGrao.alertas.length > 0 && (
                  <div className="space-y-2">
                    {resultadoGrao.alertas.map((alerta) => (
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
                        Contagem padrão a 100× (N<sub className="pr-0.5">100</sub>)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        N<sub className="pr-0.5">A</sub> = {resultadoGrao.nAMm2.toFixed(2)} grãos/mm²
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultadoGrao.n100Pol2.toFixed(2)} /pol²
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        Área média do grão (Ā)
                      </div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                        {resultadoGrao.areaMediaGraoMm2.toExponential(3)} mm²
                      </div>
                    </div>
                    <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                      {resultadoGrao.areaMediaGraoUm2.toFixed(1)} µm²
                    </div>
                  </div>

                  {resultadoGrao.interceptoMedioUm !== null && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900">
                          Intercepto linear médio (ℓ̄)
                        </div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                          {resultadoGrao.interceptoMedioMm.toFixed(5)} mm
                        </div>
                      </div>
                      <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                        {resultadoGrao.interceptoMedioUm.toFixed(2)} µm
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
