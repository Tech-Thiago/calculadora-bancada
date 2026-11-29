import { useMemo, useState } from "react";
import { Plus, Trash2, Scale, Lock, Unlock, AlertTriangle } from "lucide-react";
import reagentesData from "../data/reagentes.json";
import { calcularComposito } from "../utils/calculoCompositos";
import { carregarReagentesCustom } from "../utils/storage";
import AutocompleteInput from "../components/AutocompleteInput";
import AtalhosEscala from "../components/AtalhosEscala";
import InputStepper from "../components/InputStepper";
import { TEMAS_MODULO } from "../utils/temaModulos";
import { parseNumeroBr, sanitizarNumeroDecimal } from "../utils/numeroInput";

const tema = TEMAS_MODULO.compositos;

const fmt1 = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const fmt2 = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const fmt3 = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});
const fmtMax2 = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});

function formatarNumero(valor, casas = 2) {
  const num = Number(valor);
  if (!Number.isFinite(num)) return "—";
  if (casas === 3) return fmt3.format(num);
  if (casas === 1) return fmt1.format(num);
  return fmt2.format(num);
}

const CORES_PROPORCAO = [
  "bg-indigo-500",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-violet-500",
];

export default function ModuloCompositos({ onAbrirModoBalanca }) {
  const [modoEntrada, setModoEntrada] = useState("vol");
  const [alvoTipo, setAlvoTipo] = useState("volume");
  const [alvoValor, setAlvoValor] = useState("50");
  const [perdaPct, setPerdaPct] = useState("0");
  const [autoCompletarMatriz, setAutoCompletarMatriz] = useState(true);

  const opcoesBusca = useMemo(() => {
    const oficiais = reagentesData.reagentes
      .filter((r) => r.modulos.includes("compositos") && r.densidade_g_cm3)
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

  const [componentes, setComponentes] = useState([
    { id: "comp-1", nome: "Resina Epóxi DGEBA (básica)", densidade: "1.16", fracaoPct: "70" },
    { id: "comp-2", nome: "Fibra de Carbono (módulo padrão)", densidade: "1.78", fracaoPct: "30" },
  ]);

  function recalcularComMatriz(lista, travarMatriz) {
    if (!travarMatriz || lista.length < 2) return lista;
    const somaOutros = lista
      .slice(1)
      .reduce((acc, item) => acc + parseNumeroBr(item.fracaoPct, 0), 0);
    const restante = Math.max(0, Number((100 - somaOutros).toFixed(4)));
    return lista.map((item, idx) => (idx === 0 ? { ...item, fracaoPct: String(restante) } : item));
  }

  function atualizarComponente(id, campo, valor) {
    setComponentes((prev) => {
      const atualizada = prev.map((c) => (c.id === id ? { ...c, [campo]: valor } : c));
      if (campo === "fracaoPct" && autoCompletarMatriz) {
        return recalcularComMatriz(atualizada, true);
      }
      return atualizada;
    });
  }

  function selecionarMaterial(id, dados) {
    setComponentes((prev) =>
      prev.map((c) => (c.id === id ? { ...c, nome: dados.nome, densidade: String(dados.densidade) } : c))
    );
  }

  function adicionarComponente() {
    setComponentes((prev) => {
      const nova = [...prev, { id: `comp-${Date.now()}`, nome: "", densidade: "1.50", fracaoPct: "0" }];
      return autoCompletarMatriz ? recalcularComMatriz(nova, true) : nova;
    });
  }

  function removerComponente(id) {
    setComponentes((prev) => {
      if (prev.length <= 2) return prev;
      const filtrada = prev.filter((c) => c.id !== id);
      return autoCompletarMatriz ? recalcularComMatriz(filtrada, true) : filtrada;
    });
  }

  function alternarTravaMatriz() {
    setAutoCompletarMatriz((atual) => {
      const proximo = !atual;
      if (proximo) setComponentes((prev) => recalcularComMatriz(prev, true));
      return proximo;
    });
  }

  const somaSecundarios = useMemo(
    () =>
      componentes
        .slice(1)
        .reduce((acc, item) => acc + parseNumeroBr(item.fracaoPct, 0), 0),
    [componentes]
  );

  const temFracaoNegativa = useMemo(
    () => componentes.some((c) => parseNumeroBr(c.fracaoPct, 0) < 0),
    [componentes]
  );

  const secundariosExcedem100 =
    autoCompletarMatriz && !temFracaoNegativa && somaSecundarios > 100.05;

  const mensagemExcessoSecundarios = secundariosExcedem100
    ? `A soma dos componentes secundários (reforços/aditivos) está em ${formatarNumero(somaSecundarios, 1)}%, excedendo 100% em ${formatarNumero(somaSecundarios - 100, 1)}%. Com a trava de matriz ativa, a matriz foi reduzida a 0% — reduza os reforços/aditivos para até 100%.`
    : "";

  const resultado = useMemo(
    () =>
      calcularComposito({
        modoEntrada,
        alvoTipo,
        alvoValor: parseNumeroBr(alvoValor, 0),
        perdaPct: parseNumeroBr(perdaPct, 0),
        componentes: componentes.map((c) => ({
          id: c.id,
          nome: c.nome,
          densidade: parseNumeroBr(c.densidade, 0),
          fracaoPct: parseNumeroBr(c.fracaoPct, 0),
        })),
      }),
    [modoEntrada, alvoTipo, alvoValor, perdaPct, componentes]
  );

  function handleModoBalanca() {
    if (!resultado.valido) return;
    onAbrirModoBalanca({
      titulo: "Compósitos e Blendas",
      subtitulo: `Densidade teórica: ${formatarNumero(resultado.densidadeTeorica, 3)} g/cm³ · Total: ${formatarNumero(resultado.massaTotalG, 2)} g`,
      itens: resultado.itens.map((item) => ({
        id: item.id,
        nome: item.nome,
        massaG: item.massaG,
        detalhe: `${formatarNumero(item.wtPct, 1)}% wt · ${formatarNumero(item.volPct, 1)}% vol (${formatarNumero(item.volumeCm3, 2)} cm³)`,
      })),
    });
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* COLUNA ESQUERDA */}
      <div className="xl:col-span-7 space-y-5">
        <section className="bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Parâmetros da batelada</h3>
            <button
              type="button"
              onClick={alternarTravaMatriz}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition cursor-pointer"
            >
              {autoCompletarMatriz ? (
                <Lock className={`w-3.5 h-3.5 ${tema.travaIcon}`} />
              ) : (
                <Unlock className="w-3.5 h-3.5 text-slate-400" />
              )}
              {autoCompletarMatriz ? "Matriz fecha 100%" : "Frações manuais"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Base da composição
              </label>
              <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setModoEntrada("vol")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoEntrada === "vol"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  % vol
                </button>
                <button
                  type="button"
                  onClick={() => setModoEntrada("wt")}
                  className={`py-2 text-xs font-bold rounded-full transition cursor-pointer ${
                    modoEntrada === "wt"
                      ? tema.pillAtiva
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  % wt
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                {alvoTipo === "volume" ? "Volume final desejado" : "Massa final desejada"}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={alvoValor}
                  onChange={(e) => setAlvoValor(sanitizarNumeroDecimal(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
                <select
                  value={alvoTipo}
                  onChange={(e) => setAlvoTipo(e.target.value)}
                  className="px-3 py-2.5 text-xs font-bold"
                >
                  <option value="volume">cm³</option>
                  <option value="massa">g</option>
                </select>
              </div>
              <AtalhosEscala
                valorAtual={alvoValor}
                onChange={setAlvoValor}
                unidade={alvoTipo === "volume" ? "cm³" : "g"}
                presets={[10, 50, 100]}
                chipHover={tema.chipHover}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Perda estimada (%)
              </label>
              <InputStepper
                value={perdaPct}
                onChange={setPerdaPct}
                step={1}
                min={0}
                ariaLabel="Perda estimada (%)"
              />
            </div>
          </div>
        </section>

        <section className="bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Componentes da mistura</h3>
            <button
              type="button"
              onClick={adicionarComponente}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${tema.botaoSecundario}`}
            >
              <Plus className="w-3.5 h-3.5" /> Adicionar componente
            </button>
          </div>

          {secundariosExcedem100 && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-700/50 text-xs font-medium text-amber-900 dark:text-amber-200"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>{mensagemExcessoSecundarios}</span>
            </div>
          )}

          <div className="space-y-3">
            {componentes.map((comp, idx) => {
              const matrizBloqueada = idx === 0 && autoCompletarMatriz;
              const mostrarSlider = autoCompletarMatriz && idx >= 1;
              const valorAtualNum = parseNumeroBr(comp.fracaoPct, 0);
              const somaOutrosSecundarios = mostrarSlider
                ? Math.max(0, somaSecundarios - valorAtualNum)
                : 0;
              const maxPermitido = mostrarSlider
                ? Math.max(0, Number((100 - somaOutrosSecundarios).toFixed(2)))
                : 100;
              const valorSlider = Math.min(maxPermitido, Math.max(0, valorAtualNum));

              return (
                <div
                  key={comp.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-4 bg-slate-50"
                >
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                      {idx === 0 ? "Matriz" : `Reforço / Carga ${idx}`}
                    </label>
                    <AutocompleteInput
                      value={comp.nome}
                      onChange={(val) => atualizarComponente(comp.id, "nome", val)}
                      onSelect={(dados) => selecionarMaterial(comp.id, dados)}
                      opcoes={opcoesBusca}
                      placeholder="Buscar: epoxi, fibra, alumina..."
                      className="w-full px-3.5 py-2.5 text-sm font-medium"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                      Densidade (g/cm³)
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={comp.densidade}
                      onChange={(e) =>
                        atualizarComponente(
                          comp.id,
                          "densidade",
                          sanitizarNumeroDecimal(e.target.value)
                        )
                      }
                      className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                      {modoEntrada === "vol" ? "% vol" : "% wt"}
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={matrizBloqueada}
                      value={comp.fracaoPct}
                      onChange={(e) =>
                        atualizarComponente(
                          comp.id,
                          "fracaoPct",
                          sanitizarNumeroDecimal(e.target.value)
                        )
                      }
                      className="w-full px-3.5 py-2.5 text-sm font-mono font-bold"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-end pt-2 sm:pt-5">
                    {componentes.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removerComponente(comp.id)}
                        title="Remover componente"
                        className="p-2 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {mostrarSlider && (
                    <div className="sm:col-span-12 pt-1 flex items-center gap-3">
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">0%</span>
                      <input
                        type="range"
                        min={0}
                        max={maxPermitido}
                        step={0.5}
                        disabled={maxPermitido <= 0}
                        value={valorSlider}
                        aria-label={`Ajuste rápido da fração de ${comp.nome || `Reforço ${idx}`}`}
                        onChange={(e) => {
                          const bruto = parseFloat(e.target.value);
                          const ajustado = Math.min(
                            maxPermitido,
                            Math.max(0, Number.isFinite(bruto) ? bruto : 0)
                          );
                          atualizarComponente(comp.id, "fracaoPct", String(ajustado));
                        }}
                        className={`w-full h-1.5 rounded-lg cursor-pointer ${tema.sliderAccent}`}
                      />
                      <span className="text-[11px] font-mono text-slate-500 shrink-0 tabular-nums">
                        máx. {fmtMax2.format(maxPermitido)}%
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* COLUNA DIREITA: RESUMO BENTO */}
      <div className="xl:col-span-5 xl:sticky xl:top-5">
        {!resultado.valido ? (
          <div className="p-5 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 text-sm font-medium">
            {secundariosExcedem100 && parseNumeroBr(alvoValor, 0) > 0
              ? mensagemExcessoSecundarios
              : resultado.erro}
          </div>
        ) : (
          <aside className="bg-white p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Resultado
              </span>
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${tema.headerBadge}`}>
                Balanço de massa e volume
              </span>
            </div>

            {/* Nível 1 & Nível 2: Destaque principal e métricas secundárias */}
            <div className={`p-5 rounded-2xl ${tema.visorContainer}`}>
              <span className={`text-xs font-semibold uppercase tracking-wider ${tema.visorLabel}`}>
                Massa total a preparar
              </span>
              <div className="text-4xl font-mono font-bold tracking-tight text-slate-900 mt-1.5 tabular-nums">
                {formatarNumero(resultado.massaTotalG, 2)}
                <span className="text-lg font-mono font-semibold text-slate-400 ml-1.5">g</span>
              </div>

              <div className={`grid grid-cols-2 gap-3 mt-4 pt-4 border-t ${tema.visorDivisor}`}>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">Densidade teórica</span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {formatarNumero(resultado.densidadeTeorica, 3)} g/cm³
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-slate-500">Volume total</span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {formatarNumero(resultado.volumeTotalCm3, 2)} cm³
                  </span>
                </div>
              </div>
            </div>

            {/* Barra de proporção discreta (% massa) */}
            <div className="h-2 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800/80 p-0.5 gap-0.5">
              {resultado.itens.map((item, idx) => (
                <div
                  key={item.id}
                  style={{ width: `${Math.max(0, Math.min(100, item.wtPct))}%` }}
                  title={`${item.nome}: ${formatarNumero(item.wtPct, 1)}%`}
                  className={`${CORES_PROPORCAO[idx % CORES_PROPORCAO.length]} h-full rounded-full transition-all duration-300`}
                />
              ))}
            </div>

            {/* Nível 3: Tabela técnica compacta */}
            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[var(--bg-subtle)] border-b border-slate-200 text-[11px] text-slate-500">
                    <th className="py-2.5 pl-2.5 pr-1.5 text-left font-semibold">Componente</th>
                    <th className="py-2.5 px-1.5 text-right font-semibold whitespace-nowrap w-[1%]">Volume</th>
                    <th className="py-2.5 px-1.5 text-right font-semibold whitespace-nowrap w-[1%]">Massa</th>
                    <th className="py-2.5 pl-1.5 pr-2.5 text-right font-semibold whitespace-nowrap w-[1%]">% massa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resultado.itens.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pl-2.5 pr-1.5">
                        <div className="flex items-start gap-1.5 min-w-0">
                          <span
                            className={`w-2 h-2 mt-1 rounded-full shrink-0 ${CORES_PROPORCAO[idx % CORES_PROPORCAO.length]}`}
                          />
                          <span className="font-medium text-slate-900 whitespace-normal break-words leading-snug">
                            {item.nome}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-1.5 text-right font-mono text-slate-600 whitespace-nowrap tabular-nums">
                        {formatarNumero(item.volumeCm3, 2)} cm³
                      </td>
                      <td className={`py-2.5 px-1.5 text-right font-mono font-bold whitespace-nowrap tabular-nums ${tema.valorItem}`}>
                        {formatarNumero(item.massaG, 2)} g
                      </td>
                      <td className="py-2.5 pl-1.5 pr-2.5 text-right font-mono text-slate-600 whitespace-nowrap tabular-nums">
                        {formatarNumero(item.wtPct, 1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[var(--bg-subtle)] border-t border-slate-200">
                    <td className="py-2.5 pl-2.5 pr-1.5 font-bold text-slate-900">Total</td>
                    <td className="py-2.5 px-1.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap tabular-nums">
                      {formatarNumero(resultado.volumeTotalCm3, 2)} cm³
                    </td>
                    <td className="py-2.5 px-1.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap tabular-nums">
                      {formatarNumero(resultado.massaTotalG, 2)} g
                    </td>
                    <td className="py-2.5 pl-1.5 pr-2.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap tabular-nums">
                      {formatarNumero(100, 1)}%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <button
              type="button"
              onClick={handleModoBalanca}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold transition cursor-pointer ${tema.botaoPrimario}`}
            >
              <Scale className="w-4 h-4" /> Abrir Modo Balança
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}
