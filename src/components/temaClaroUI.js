export function pillAtivaClaro(tema) {
  return tema.pillAtiva
    .replace("bg-white", "bg-slate-900")
    .replace("text-slate-900", "text-white");
}

export const PILL_INATIVA_CLARO =
  "text-slate-700 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white";

export const TRILHO_PILL_CLARO =
  "bg-slate-200/75 border border-slate-300/70 dark:bg-slate-800/80 dark:border-transparent";
