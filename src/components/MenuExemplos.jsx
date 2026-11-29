import { memo, useEffect, useRef, useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";

function MenuExemplos({
  itens = [],
  onSelect,
  label = "Exemplos",
  alinhamento = "right",
}) {
  const [aberto, setAberto] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!aberto) return;

    function aoClicarFora(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setAberto(false);
      }
    }

    function aoPressionarTecla(event) {
      if (event.key === "Escape") {
        setAberto(false);
      }
    }

    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoPressionarTecla);
    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoPressionarTecla);
    };
  }, [aberto]);

  if (!itens.length) return null;

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={aberto}
        onClick={() => setAberto((prev) => !prev)}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-white/6 text-slate-700 dark:text-slate-300 border border-slate-300/80 dark:border-white/10 hover:bg-slate-200/80 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5 text-slate-700/75 dark:text-slate-400 shrink-0" />
        <span>{label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-700/75 dark:text-slate-400 transition-transform duration-150 ${
            aberto ? "rotate-180" : ""
          }`}
        />
      </button>

      {aberto && (
        <div
          role="menu"
          className={`absolute ${
            alinhamento === "left" ? "left-0" : "right-0"
          } mt-2 w-72 sm:w-80 max-h-72 overflow-y-auto z-30 rounded-2xl bg-[var(--bg-surface)] border border-slate-200/80 dark:border-white/12 shadow-xl dark:shadow-[0_16px_40px_-10px_rgba(0,0,0,0.65)] p-1.5`}
        >
          {itens.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => {
                if (item.onSelect) {
                  item.onSelect(item);
                } else {
                  onSelect?.(item);
                }
                setAberto(false);
              }}
              className="w-full text-left flex items-start justify-between gap-2 px-3 py-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-white/8 transition cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {item.titulo}
                </div>
                {item.descricao && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {item.descricao}
                  </div>
                )}
              </div>
              {item.badge && (
                <span className="shrink-0 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default memo(MenuExemplos);
