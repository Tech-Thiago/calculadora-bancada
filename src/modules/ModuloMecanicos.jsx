import { useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import {
  EXEMPLOS_MECANICOS_PRESET,
  calcularAreaSecao,
  calcularEnsaioMecanico,
  converterEngenhariaVerdadeira,
  converterForca,
} from "../utils/calculoMecanicos";
import { TEMAS_MODULO } from "../utils/temaModulos";
import { sanitizarNumeroDecimal } from "../utils/numeroInput";

const tema = TEMAS_MODULO.mecanicos;

function formatarTensaoPrincipal(valorPa, unidadeTensao) {
  if (unidadeTensao === "GPa") {
    return {
      principal: (valorPa / 1e9).toFixed(4),
      unidade: "GPa",
      secundaria: `${(valorPa / 1e6).toFixed(2)} MPa · ${(valorPa / (9.80665 * 1e6)).toFixed(2)} kgf/mm²`,
    };
  }
  if (unidadeTensao === "kgf/mm2") {
    return {
      principal: (valorPa / (9.80665 * 1e6)).toFixed(3),
      unidade: "kgf/mm²",
      secundaria: `${(valorPa / 1e6).toFixed(2)} MPa · ${(valorPa / 1e9).toFixed(4)} GPa`,
    };
  }
  return {
    principal: (valorPa / 1e6).toFixed(2),
    unidade: "MPa",
    secundaria: `${(valorPa / 1e9).toFixed(4)} GPa · ${(valorPa / (9.80665 * 1e6)).toFixed(2)} kgf/mm²`,
  };
}

function formatarTensaoCurta(valorPa, unidadeTensao) {
  if (unidadeTensao === "GPa") {
    return `${(valorPa / 1e9).toFixed(4)} GPa`;
  }
  if (unidadeTensao === "kgf/mm2") {
    return `${(valorPa / (9.80665 * 1e6)).toFixed(2)} kgf/mm²`;
  }
  return `${(valorPa / 1e6).toFixed(2)} MPa`;
}

export default function ModuloMecanicos() {
  const exemploInicial = EXEMPLOS_MECANICOS_PRESET[0];

  const [modoModulo, setModoModulo] = useState("ensaio");
  const [tipoEnsaio, setTipoEnsaio] = useState(exemploInicial.tipoEnsaio);
  const [unidadeTensaoExibicao, setUnidadeTensaoExibicao] = useState("MPa");

  // Estado do modo Ensaio Completo
  const [geometria, setGeometria] = useState(exemploInicial.geometria);
  const [unidadeDimensao, setUnidadeDimensao] = useState(exemploInicial.unidadeDimensao);
  const [diametro, setDiametro] = useState(exemploInicial.diametro);
  const [largura, setLargura] = useState(exemploInicial.largura);
  const [espessura, setEspessura] = useState(exemploInicial.espessura);
  const [diametroExterno, setDiametroExterno] = useState(exemploInicial.diametroExterno);
  const [diametroInterno, setDiametroInterno] = useState(exemploInicial.diametroInterno);

  const [unidadeForca, setUnidadeForca] = useState(exemploInicial.unidadeForca);
  const [forca, setForca] = useState(exemploInicial.forca);
  const [comprimentoInicial, setComprimentoInicial] = useState(exemploInicial.comprimentoInicial);
  const [modoDeformacao, setModoDeformacao] = useState(exemploInicial.modoDeformacao);
  const [deformacaoValor, setDeformacaoValor] = useState(exemploInicial.deformacaoValor);

  // Estado do modo Conversor Eng <-> Verd
  const [direcaoConv, setDirecaoConv] = useState("eng_para_verd");
  const [tensaoConv, setTensaoConv] = useState("290");
  const [unidadeTensaoConv, setUnidadeTensaoConv] = useState("MPa");
  const [deformacaoConv, setDeformacaoConv] = useState("8.0");
  const [unidadeDeformacaoConv, setUnidadeDeformacaoConv] = useState("pct");

  const previaSecao = useMemo(
    () =>
      calcularAreaSecao({
        geometria,
        unidadeDimensao,
        diametro,
        largura,
        espessura,
        diametroExterno,
        diametroInterno,
      }),
    [geometria, unidadeDimensao, diametro, largura, espessura, diametroExterno, diametroInterno]
  );

  const previaForca = useMemo(
    () => converterForca(forca, unidadeForca, "N"),
    [forca, unidadeForca]
  );

  const resultadoEnsaio = useMemo(() => {
    if (modoModulo !== "ensaio") return null;
    return calcularEnsaioMecanico({
      tipoEnsaio,
      geometria,
      unidadeDimensao,
      diametro,
      largura,
      espessura,
      diametroExterno,
      diametroInterno,
      forca,
      unidadeForca,
      comprimentoInicial,
      modoDeformacao,
      deformacaoValor,
      unidadeComprimento: unidadeDimensao,
    });
  }, [
    modoModulo,
    tipoEnsaio,
    geometria,
    unidadeDimensao,
    diametro,
    largura,
    espessura,
    diametroExterno,
    diametroInterno,
    forca,
    unidadeForca,
    comprimentoInicial,
    modoDeformacao,
    deformacaoValor,
  ]);

  const resultadoConversor = useMemo(() => {
    if (modoModulo !== "conversor") return null;
    return converterEngenhariaVerdadeira({
      tipoEnsaio,
      direcao: direcaoConv,
      tensao: tensaoConv,
      unidadeTensao: unidadeTensaoConv,
      deformacao: deformacaoConv,
      unidadeDeformacao: unidadeDeformacaoConv,
    });
  }, [
    modoModulo,
    tipoEnsaio,
    direcaoConv,
    tensaoConv,
    unidadeTensaoConv,
    deformacaoConv,
    unidadeDeformacaoConv,
  ]);

  function aplicarExemplo(nome) {
    const preset = EXEMPLOS_MECANICOS_PRESET.find((ex) => ex.nome === nome);
    if (!preset) return;
    setModoModulo("ensaio");
    setTipoEnsaio(preset.tipoEnsaio);
    setGeometria(preset.geometria);
    setUnidadeDimensao(preset.unidadeDimensao);
    setDiametro(preset.diametro);
    setLargura(preset.largura);
    setEspessura(preset.espessura);
    setDiametroExterno(preset.diametroExterno);
    setDiametroInterno(preset.diametroInterno);
    setUnidadeForca(preset.unidadeForca);
    setForca(preset.forca);
    setComprimentoInicial(preset.comprimentoInicial);
    setModoDeformacao(preset.modoDeformacao);
    setDeformacaoValor(preset.deformacaoValor);
  }

  const resultadoAtivo = modoModulo === "ensaio" ? resultadoEnsaio : resultadoConversor;

  const visorEnsaio =
    modoModulo === "ensaio" && resultadoEnsaio?.valido
      ? formatarTensaoPrincipal(resultadoEnsaio.tensaoEngPa, unidadeTensaoExibicao)
      : null;

  const visorConversor =
    modoModulo === "conversor" && resultadoConversor?.valido
      ? formatarTensaoPrincipal(
          direcaoConv === "eng_para_verd"
            ? resultadoConversor.tensaoVerdPa
            : resultadoConversor.tensaoEngPa,
          unidadeTensaoExibicao
        )
      : null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* COLUNA ESQUERDA */}
      <div className="xl:col-span-7 space-y-5">
        <section className="bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Parâmetros do ensaio mecânico
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              Tração · Compressão
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Modo de cálculo
              </label>
              <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setModoModulo("ensaio")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoModulo === "ensaio"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Ensaio Completo
                </button>
                <button
                  type="button"
                  onClick={() => setModoModulo("conversor")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoModulo === "conversor"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Eng. ↔ Verd.
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Solicitação
              </label>
              <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setTipoEnsaio("tracao")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    tipoEnsaio === "tracao"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Tração
                </button>
                <button
                  type="button"
                  onClick={() => setTipoEnsaio("compressao")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    tipoEnsaio === "compressao"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Compressão
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {modoModulo === "ensaio" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Unidade de força
                  </label>
                  <div className="grid grid-cols-3 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                    {["N", "kN", "kgf"].map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnidadeForca(u)}
                        className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                          unidadeForca === u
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
                    Dimensões / compr.
                  </label>
                  <div className="grid grid-cols-3 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                    {["mm", "cm", "m"].map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnidadeDimensao(u)}
                        className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                          unidadeDimensao === u
                            ? tema.pillAtiva
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className={modoModulo === "conversor" ? "sm:col-span-3" : ""}>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Tensão de exibição
              </label>
              <div className="grid grid-cols-3 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                {[
                  { id: "MPa", label: "MPa" },
                  { id: "GPa", label: "GPa" },
                  { id: "kgf/mm2", label: "kgf/mm²" },
                ].map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUnidadeTensaoExibicao(u.id)}
                    className={`py-2 text-[11px] font-bold rounded-full transition cursor-pointer ${
                      unidadeTensaoExibicao === u.id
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

          {modoModulo === "ensaio" && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs font-medium text-slate-400 mr-1">Exemplos:</span>
              {EXEMPLOS_MECANICOS_PRESET.map((ex) => (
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
          )}
        </section>

        {modoModulo === "ensaio" ? (
          <section className="bg-white p-6 space-y-6">
            {/* Geometria da seção transversal */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Geometria da seção transversal
                </h3>
                <div className="grid grid-cols-3 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                  {[
                    { id: "circular", label: "Circular" },
                    { id: "retangular", label: "Retangular" },
                    { id: "tubular", label: "Tubular" },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGeometria(g.id)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                        geometria === g.id
                          ? tema.pillAtiva
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {geometria === "circular" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Diâmetro — d ({unidadeDimensao})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={diametro}
                    onChange={(e) => setDiametro(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="Ex: 12.5"
                    className="w-full sm:max-w-xs px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>
              )}

              {geometria === "retangular" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">
                      Largura — b ({unidadeDimensao})
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={largura}
                      onChange={(e) => setLargura(sanitizarNumeroDecimal(e.target.value))}
                      placeholder="Ex: 12.5"
                      className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">
                      Espessura — h ({unidadeDimensao})
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={espessura}
                      onChange={(e) => setEspessura(sanitizarNumeroDecimal(e.target.value))}
                      placeholder="Ex: 4.0"
                      className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                    />
                  </div>
                </div>
              )}

              {geometria === "tubular" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">
                      Diâmetro externo — D<sub className="pr-0.5">ext</sub> ({unidadeDimensao})
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={diametroExterno}
                      onChange={(e) => setDiametroExterno(sanitizarNumeroDecimal(e.target.value))}
                      placeholder="Ex: 20"
                      className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-2">
                      Diâmetro interno — D<sub className="pr-0.5">int</sub> ({unidadeDimensao})
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={diametroInterno}
                      onChange={(e) => setDiametroInterno(sanitizarNumeroDecimal(e.target.value))}
                      placeholder="Ex: 14"
                      className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                    />
                  </div>
                </div>
              )}

              {previaSecao.valido ? (
                <div className="p-3.5 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="block text-[11px] font-semibold text-slate-500">
                      Área inicial da seção (A<sub className="pr-0.5">0</sub>)
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {previaSecao.areaMm2.toFixed(3)} mm²
                    </span>
                  </div>
                  <div className="text-right font-mono text-xs text-slate-500 tabular-nums">
                    <span>{previaSecao.areaM2.toExponential(4)} m²</span>
                    {previaSecao.espessuraParedeMm !== null && (
                      <span className="ml-3">
                        t = {previaSecao.espessuraParedeMm.toFixed(2)} mm
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-medium text-amber-800 dark:text-amber-200">
                  {previaSecao.erro}
                </div>
              )}
            </div>

            {/* Carga e Deformação */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">
                Carga aplicada e deformação
              </h3>

              <div className="p-4 bg-slate-50 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-500">
                  Força aplicada — F ({unidadeForca})
                </label>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={forca}
                    onChange={(e) => setForca(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="Ex: 25000"
                    className="w-full sm:max-w-xs px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                  {previaForca.valido && (
                    <div className="text-xs font-mono text-slate-500 tabular-nums">
                      {unidadeForca !== "N" && `${previaForca.valorN.toFixed(1)} N`}
                      {unidadeForca !== "N" && " · "}
                      {unidadeForca !== "kN" && `${previaForca.valorKN.toFixed(3)} kN`}
                      {unidadeForca !== "kN" && unidadeForca !== "kgf" && " · "}
                      {unidadeForca !== "kgf" && `${previaForca.valorKgf.toFixed(2)} kgf`}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">
                    Comprimento inicial — L<sub>0</sub> ({unidadeDimensao})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={comprimentoInicial}
                    onChange={(e) => setComprimentoInicial(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="Ex: 50"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label className="text-xs font-semibold text-slate-500">
                      {modoDeformacao === "deltaL"
                        ? tipoEnsaio === "tracao"
                          ? `Alongamento — ΔL (${unidadeDimensao})`
                          : `Encurtamento — ΔL (${unidadeDimensao})`
                        : "Comprimento final — L"}
                      {modoDeformacao === "comprimentoFinal" && (
                        <>
                          <sub>f</sub> ({unidadeDimensao})
                        </>
                      )}
                    </label>
                    <div className="grid grid-cols-2 p-0.5 rounded-full bg-slate-100 dark:bg-slate-800/80">
                      <button
                        type="button"
                        onClick={() => setModoDeformacao("deltaL")}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition cursor-pointer ${
                          modoDeformacao === "deltaL"
                            ? tema.pillAtiva
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        ΔL
                      </button>
                      <button
                        type="button"
                        onClick={() => setModoDeformacao("comprimentoFinal")}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition cursor-pointer ${
                          modoDeformacao === "comprimentoFinal"
                            ? tema.pillAtiva
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        }`}
                      >
                        L<sub>f</sub>
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={deformacaoValor}
                    onChange={(e) => setDeformacaoValor(sanitizarNumeroDecimal(e.target.value))}
                    placeholder={modoDeformacao === "deltaL" ? "Ex: 0.049" : "Ex: 5.40"}
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Conversor direto Engenharia ↔ Verdadeira
              </h3>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Direção da conversão
              </label>
              <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setDirecaoConv("eng_para_verd")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    direcaoConv === "eng_para_verd"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Engenharia → Verdadeira
                </button>
                <button
                  type="button"
                  onClick={() => setDirecaoConv("verd_para_eng")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    direcaoConv === "verd_para_eng"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  Verdadeira → Engenharia
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  {direcaoConv === "eng_para_verd" ? (
                    <>
                      Tensão de engenharia (σ<sub className="pr-0.5">eng</sub>)
                    </>
                  ) : (
                    <>
                      Tensão verdadeira (σ<sub className="pr-0.5">verd</sub>)
                    </>
                  )}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={tensaoConv}
                    onChange={(e) => setTensaoConv(sanitizarNumeroDecimal(e.target.value))}
                    placeholder="Ex: 290"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                  />
                  <select
                    value={unidadeTensaoConv}
                    onChange={(e) => setUnidadeTensaoConv(e.target.value)}
                    aria-label="Unidade de tensão de entrada"
                    className="px-3 py-2.5 text-xs font-bold"
                  >
                    <option value="MPa">MPa</option>
                    <option value="GPa">GPa</option>
                    <option value="Pa">Pa</option>
                    <option value="kgf/mm2">kgf/mm²</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="text-xs font-semibold text-slate-500">
                    {direcaoConv === "eng_para_verd" ? (
                      <>Deformação eng. (e)</>
                    ) : (
                      <>
                        Deformação verd. (ε<sub className="pr-0.5">verd</sub>)
                      </>
                    )}
                  </label>
                  <div className="grid grid-cols-2 p-0.5 rounded-full bg-slate-100 dark:bg-slate-800/80">
                    <button
                      type="button"
                      onClick={() => setUnidadeDeformacaoConv("pct")}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition cursor-pointer ${
                        unidadeDeformacaoConv === "pct"
                          ? tema.pillAtiva
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      %
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnidadeDeformacaoConv("fracao")}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition cursor-pointer ${
                        unidadeDeformacaoConv === "fracao"
                          ? tema.pillAtiva
                          : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                      }`}
                    >
                      mm/mm
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={deformacaoConv}
                  onChange={(e) => setDeformacaoConv(sanitizarNumeroDecimal(e.target.value))}
                  placeholder={unidadeDeformacaoConv === "pct" ? "Ex: 8.0" : "Ex: 0.08"}
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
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
        ) : modoModulo === "ensaio" ? (
          <aside className="bg-white p-6 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Resultado
              </span>
              <span
                className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full border ${tema.headerBadge}`}
              >
                ASTM E8 · E9
              </span>
            </div>

            <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
              <span className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}>
                <span className="uppercase">Tensão de engenharia</span>{" "}
                <span className="normal-case tracking-normal">
                  (σ<sub className="pr-0.5">eng</sub>)
                </span>
              </span>
              <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                {visorEnsaio.principal}
                <span className="text-lg font-semibold text-slate-400 ml-1.5">
                  {visorEnsaio.unidade}
                </span>
              </div>
              <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                {visorEnsaio.secundaria}
              </div>

              <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    Tensão verd. (σ<sub className="pr-0.5">verd</sub>)
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {formatarTensaoCurta(resultadoEnsaio.tensaoVerdPa, unidadeTensaoExibicao)}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    Deform. eng. (e)
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {resultadoEnsaio.deformacaoEngPct.toFixed(3)}%
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    Módulo de Young (E)
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {resultadoEnsaio.moduloYoungGPa !== null
                      ? `${resultadoEnsaio.moduloYoungGPa.toFixed(2)} GPa`
                      : "—"}
                  </span>
                </div>
              </div>
            </div>

            {resultadoEnsaio.alertas.length > 0 && (
              <div className="space-y-2">
                {resultadoEnsaio.alertas.map((alerta) => (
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
                    Força aplicada (F)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {(resultadoEnsaio.entradasSI.forcaN / 1000).toFixed(4)} kN ·{" "}
                    {(resultadoEnsaio.entradasSI.forcaN / 9.80665).toFixed(2)} kgf
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultadoEnsaio.entradasSI.forcaN.toFixed(1)} N
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Área inicial (A<sub className="pr-0.5">0</sub>)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultadoEnsaio.areaInicialM2.toExponential(4)} m²
                    {resultadoEnsaio.espessuraParedeMm !== null &&
                      ` · t = ${resultadoEnsaio.espessuraParedeMm.toFixed(2)} mm`}
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultadoEnsaio.areaInicialMm2.toFixed(3)} mm²
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Área instantânea (A)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultadoEnsaio.areaInstantaneaM2.toExponential(4)} m²
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultadoEnsaio.areaInstantaneaMm2.toFixed(3)} mm²
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Deformação verdadeira (ε<sub className="pr-0.5">verd</sub>)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultadoEnsaio.deformacaoVerd.toFixed(6)} mm/mm · ΔL ={" "}
                    {resultadoEnsaio.deltaLMm.toFixed(3)} mm
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultadoEnsaio.deformacaoVerdPct.toFixed(3)}%
                </div>
              </div>

              {resultadoEnsaio.moduloYoungGPa !== null && (
                <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900">
                      Módulo de Young (E)
                    </div>
                    <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                      {resultadoEnsaio.moduloYoungMPa.toFixed(1)} MPa
                    </div>
                  </div>
                  <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                    {resultadoEnsaio.moduloYoungGPa.toFixed(2)} GPa
                  </div>
                </div>
              )}
            </div>
          </aside>
        ) : (
          <aside className="bg-white p-6 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Resultado
              </span>
              <span
                className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full border ${tema.headerBadge}`}
              >
                ASTM E8 · E9
              </span>
            </div>

            <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
              <span className={`text-[11px] font-mono font-bold tracking-wider ${tema.visorLabel}`}>
                {direcaoConv === "eng_para_verd" ? (
                  <>
                    <span className="uppercase">Tensão verdadeira</span>{" "}
                    <span className="normal-case tracking-normal">
                      (σ<sub className="pr-0.5">verd</sub>)
                    </span>
                  </>
                ) : (
                  <>
                    <span className="uppercase">Tensão de engenharia</span>{" "}
                    <span className="normal-case tracking-normal">
                      (σ<sub className="pr-0.5">eng</sub>)
                    </span>
                  </>
                )}
              </span>
              <div className="text-4xl font-mono font-extrabold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                {visorConversor.principal}
                <span className="text-lg font-semibold text-slate-400 ml-1.5">
                  {visorConversor.unidade}
                </span>
              </div>
              <div className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
                {visorConversor.secundaria}
              </div>

              <div className={`grid grid-cols-3 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    {direcaoConv === "eng_para_verd" ? (
                      <>
                        Tensão eng. (σ<sub className="pr-0.5">eng</sub>)
                      </>
                    ) : (
                      <>
                        Tensão verd. (σ<sub className="pr-0.5">verd</sub>)
                      </>
                    )}
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {formatarTensaoCurta(
                      direcaoConv === "eng_para_verd"
                        ? resultadoConversor.tensaoEngPa
                        : resultadoConversor.tensaoVerdPa,
                      unidadeTensaoExibicao
                    )}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    Deform. eng. (e)
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {resultadoConversor.deformacaoEngPct.toFixed(3)}%
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">
                    Deform. verd. (ε<sub className="pr-0.5">verd</sub>)
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {resultadoConversor.deformacaoVerdPct.toFixed(3)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Tensão de engenharia (σ<sub className="pr-0.5">eng</sub>)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultadoConversor.tensaoEngGPa.toFixed(4)} GPa ·{" "}
                    {resultadoConversor.tensaoEngKgfMm2.toFixed(2)} kgf/mm²
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultadoConversor.tensaoEngMPa.toFixed(2)} MPa
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Tensão verdadeira (σ<sub className="pr-0.5">verd</sub>)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultadoConversor.tensaoVerdGPa.toFixed(4)} GPa ·{" "}
                    {resultadoConversor.tensaoVerdKgfMm2.toFixed(2)} kgf/mm²
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultadoConversor.tensaoVerdMPa.toFixed(2)} MPa
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Deformação de engenharia (e)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultadoConversor.deformacaoEng.toFixed(6)} mm/mm
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultadoConversor.deformacaoEngPct.toFixed(3)}%
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900">
                    Deformação verdadeira (ε<sub className="pr-0.5">verd</sub>)
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {resultadoConversor.deformacaoVerd.toFixed(6)} mm/mm
                  </div>
                </div>
                <div className={`font-mono text-base font-extrabold shrink-0 tabular-nums ${tema.valorItem}`}>
                  {resultadoConversor.deformacaoVerdPct.toFixed(3)}%
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
