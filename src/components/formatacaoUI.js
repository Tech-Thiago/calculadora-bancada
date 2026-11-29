const formatadoresFixos = new Map();
const formatadoresMax = new Map();

function obterFormatadorFixo(casas) {
  if (!formatadoresFixos.has(casas)) {
    formatadoresFixos.set(
      casas,
      new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
      })
    );
  }
  return formatadoresFixos.get(casas);
}

function obterFormatadorMax(maxCasas) {
  if (!formatadoresMax.has(maxCasas)) {
    formatadoresMax.set(
      maxCasas,
      new Intl.NumberFormat("pt-BR", {
        maximumFractionDigits: maxCasas,
      })
    );
  }
  return formatadoresMax.get(maxCasas);
}

export function fmtNum(valor, casas = 2) {
  const num = Number(valor);
  if (!Number.isFinite(num)) return "—";
  const seguro = Object.is(num, -0) ? 0 : num;
  return obterFormatadorFixo(casas).format(seguro);
}

export function fmtNumMax(valor, maxCasas = 2) {
  const num = Number(valor);
  if (!Number.isFinite(num)) return "—";
  const seguro = Object.is(num, -0) ? 0 : num;
  return obterFormatadorMax(maxCasas).format(seguro);
}

export function fmtExp(valor, casas = 4) {
  const num = Number(valor);
  if (!Number.isFinite(num)) return "—";
  const seguro = Object.is(num, -0) ? 0 : num;
  return seguro.toExponential(casas).replace(".", ",");
}
