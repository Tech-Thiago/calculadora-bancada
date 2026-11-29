export const FONTES_RADIACAO_DRX = {
  cu_ka1: {
    id: "cu_ka1",
    nome: "Cu Kα₁",
    lambdaA: 1.540598,
    lambdaNm: 0.1540598,
    detalhe: "Monocromática",
  },
  cu_ka: {
    id: "cu_ka",
    nome: "Cu Kα",
    lambdaA: 1.54184,
    lambdaNm: 0.154184,
    detalhe: "Média ponderada 2:1",
  },
  co_ka1: {
    id: "co_ka1",
    nome: "Co Kα₁",
    lambdaA: 1.78897,
    lambdaNm: 0.178897,
    detalhe: "Monocromática",
  },
  co_ka: {
    id: "co_ka",
    nome: "Co Kα",
    lambdaA: 1.79026,
    lambdaNm: 0.179026,
    detalhe: "Média ponderada",
  },
  mo_ka1: {
    id: "mo_ka1",
    nome: "Mo Kα₁",
    lambdaA: 0.7093,
    lambdaNm: 0.07093,
    detalhe: "Monocromática",
  },
  mo_ka: {
    id: "mo_ka",
    nome: "Mo Kα",
    lambdaA: 0.71073,
    lambdaNm: 0.071073,
    detalhe: "Média ponderada",
  },
  manual: {
    id: "manual",
    nome: "Manual (λ)",
    lambdaA: null,
    lambdaNm: null,
    detalhe: "Informado pelo usuário",
  },
};

export const EXEMPLOS_DRX_PRESET = [
  {
    nome: "Si (111) · Cu Kα₁",
    modoModulo: "bragg_direto",
    fonteRadiacao: "cu_ka1",
    lambdaManual: "1.5406",
    unidadeLambda: "A",
    doisTheta: "28.443",
    espacamentoD: "3.1356",
    unidadeD: "A",
    ordemN: "1",
    fwhmObs: "0.25",
    fwhmInst: "0.08",
    unidadeFwhm: "graus",
    modeloCorrecao: "gaussiana",
    fatorFormaK: "0.90",
  },
  {
    nome: "Fe-α (110) · Co Kα₁",
    modoModulo: "bragg_inverso",
    fonteRadiacao: "co_ka1",
    lambdaManual: "1.7890",
    unidadeLambda: "A",
    doisTheta: "52.38",
    espacamentoD: "2.0268",
    unidadeD: "A",
    ordemN: "1",
    fwhmObs: "0.35",
    fwhmInst: "0.10",
    unidadeFwhm: "graus",
    modeloCorrecao: "gaussiana",
    fatorFormaK: "0.90",
  },
  {
    nome: "ZnO (101) · Scherrer",
    modoModulo: "scherrer",
    fonteRadiacao: "cu_ka",
    lambdaManual: "1.5418",
    unidadeLambda: "A",
    doisTheta: "36.25",
    espacamentoD: "2.476",
    unidadeD: "A",
    ordemN: "1",
    fwhmObs: "0.45",
    fwhmInst: "0.10",
    unidadeFwhm: "graus",
    modeloCorrecao: "gaussiana",
    fatorFormaK: "0.90",
  },
];

/**
 * Converte número ou string numérica (pt-BR com ',' ou '.') de forma estrita.
 */
export function parseNumeroEstrito(valor) {
  if (typeof valor === "number") {
    return Number.isFinite(valor) ? valor : NaN;
  }
  if (typeof valor !== "string") {
    return NaN;
  }
  const trimmed = valor.trim();
  if (!trimmed || /\s/.test(trimmed)) {
    return NaN;
  }
  const separadores = trimmed.match(/[.,]/g);
  if (separadores && separadores.length > 1) {
    return NaN;
  }
  const limpo = trimmed.replace(",", ".");
  if (limpo === "-" || limpo === "+" || limpo === "." || limpo === "-." || limpo === "+.") {
    return NaN;
  }
  const num = Number(limpo);
  return Number.isFinite(num) ? num : NaN;
}

function erroDrx(mensagem) {
  return {
    valido: false,
    erro: mensagem,
    alertas: [],
  };
}

function resolverComprimentoOnda(fonteRadiacao, lambdaManual, unidadeLambda) {
  if (!Object.hasOwn(FONTES_RADIACAO_DRX, fonteRadiacao)) {
    return { valido: false, erro: `Fonte de radiação inválida: "${fonteRadiacao}".` };
  }
  if (unidadeLambda !== "A" && unidadeLambda !== "nm") {
    return { valido: false, erro: 'Unidade de λ inválida. Use "A" ou "nm".' };
  }
  if (fonteRadiacao === "manual") {
    const val = parseNumeroEstrito(lambdaManual);
    if (!Number.isFinite(val) || val <= 0) {
      return { valido: false, erro: "Informe um comprimento de onda (λ) válido e maior que zero." };
    }
    const lambdaA = unidadeLambda === "A" ? val : val * 10;
    const lambdaNm = unidadeLambda === "nm" ? val : val / 10;
    return { valido: true, lambdaA, lambdaNm };
  }
  const fonte = FONTES_RADIACAO_DRX[fonteRadiacao];
  return { valido: true, lambdaA: fonte.lambdaA, lambdaNm: fonte.lambdaNm };
}

/**
 * Calcula espaçamento interplanar (modo "direto") ou ângulo 2θ (modo "inverso") pela Lei de Bragg,
 * vetor de espalhamento q e ângulos equivalentes em Cu/Co/Mo Kα1.
 */
export function calcularBragg(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroDrx("Parâmetros de entrada para Lei de Bragg inválidos.");
  }

  const modo = Object.hasOwn(entrada, "modo") ? entrada.modo : "direto";
  const unidadeD = Object.hasOwn(entrada, "unidadeD") ? entrada.unidadeD : "A";
  const ordemNRaw = Object.hasOwn(entrada, "ordemN") ? entrada.ordemN : 1;
  const fonteRadiacao = Object.hasOwn(entrada, "fonteRadiacao") ? entrada.fonteRadiacao : "cu_ka1";
  const unidadeLambda = Object.hasOwn(entrada, "unidadeLambda") ? entrada.unidadeLambda : "A";

  if (modo !== "direto" && modo !== "inverso") {
    return erroDrx('Modo de Bragg inválido. Use "direto" ou "inverso".');
  }
  if (unidadeD !== "A" && unidadeD !== "nm" && unidadeD !== "pm") {
    return erroDrx('Unidade de espaçamento d inválida. Use "A", "nm" ou "pm".');
  }

  const ordemN = parseNumeroEstrito(ordemNRaw);
  if (!Number.isInteger(ordemN) || ordemN < 1) {
    return erroDrx("A ordem de difração (n) deve ser um número inteiro maior ou igual a 1.");
  }

  const resLambda = resolverComprimentoOnda(fonteRadiacao, entrada.lambdaManual, unidadeLambda);
  if (!resLambda.valido) {
    return erroDrx(resLambda.erro);
  }
  const { lambdaA, lambdaNm } = resLambda;

  let doisThetaGraus = 0;
  let thetaGraus = 0;
  let thetaRad = 0;
  let espacamentoDA = 0;

  if (modo === "direto") {
    const doisTheta = parseNumeroEstrito(entrada.doisTheta);
    if (!Number.isFinite(doisTheta) || doisTheta <= 0 || doisTheta >= 180) {
      return erroDrx("Informe um ângulo 2θ válido estritamente entre 0° e 180°.");
    }
    doisThetaGraus = doisTheta;
    thetaGraus = doisThetaGraus / 2;
    thetaRad = (thetaGraus * Math.PI) / 180;
    espacamentoDA = (ordemN * lambdaA) / (2 * Math.sin(thetaRad));
  } else {
    const dVal = parseNumeroEstrito(entrada.espacamentoD);
    if (!Number.isFinite(dVal) || dVal <= 0) {
      return erroDrx("Informe um espaçamento interplanar (d) válido e maior que zero.");
    }
    if (unidadeD === "A") {
      espacamentoDA = dVal;
    } else if (unidadeD === "nm") {
      espacamentoDA = dVal * 10;
    } else {
      espacamentoDA = dVal / 100;
    }

    const s = (ordemN * lambdaA) / (2 * espacamentoDA);
    if (s > 1 || s <= 0) {
      return erroDrx(
        "Condição de Bragg fisicamente impossível (n·λ / (2d) > 1): o espaçamento d informado é menor que o limite mínimo λ·n/2 para esta radiação."
      );
    }
    thetaRad = Math.asin(s);
    thetaGraus = (thetaRad * 180) / Math.PI;
    doisThetaGraus = 2 * thetaGraus;
  }

  const espacamentoDNm = espacamentoDA / 10;
  const espacamentoDPm = espacamentoDA * 100;
  const vetorEspalhamentoAInv = (4 * Math.PI * Math.sin(thetaRad)) / lambdaA;
  const vetorEspalhamentoNmInv = vetorEspalhamentoAInv * 10;

  const equivalentesRadiacao = {};
  for (const chave of ["cu_ka1", "co_ka1", "mo_ka1"]) {
    const sK = (ordemN * FONTES_RADIACAO_DRX[chave].lambdaA) / (2 * espacamentoDA);
    equivalentesRadiacao[chave] =
      sK > 0 && sK <= 1 ? (2 * Math.asin(sK) * 180) / Math.PI : null;
  }

  return {
    valido: true,
    erro: null,
    alertas: [],
    modo,
    fonteRadiacao,
    lambdaA,
    lambdaNm,
    ordemN,
    doisThetaGraus,
    thetaGraus,
    thetaRad,
    espacamentoDA,
    espacamentoDNm,
    espacamentoDPm,
    vetorEspalhamentoAInv,
    vetorEspalhamentoNmInv,
    equivalentesRadiacao,
  };
}

/**
 * Calcula tamanho médio de cristalito pela Equação de Scherrer com correção instrumental opcional.
 */
export function calcularScherrer(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroDrx("Parâmetros de entrada para Scherrer inválidos.");
  }

  const unidadeFwhm = Object.hasOwn(entrada, "unidadeFwhm") ? entrada.unidadeFwhm : "graus";
  const modeloCorrecao = Object.hasOwn(entrada, "modeloCorrecao")
    ? entrada.modeloCorrecao
    : "gaussiana";
  const fatorFormaKRaw = Object.hasOwn(entrada, "fatorFormaK") ? entrada.fatorFormaK : 0.9;
  const fonteRadiacao = Object.hasOwn(entrada, "fonteRadiacao") ? entrada.fonteRadiacao : "cu_ka1";
  const unidadeLambda = Object.hasOwn(entrada, "unidadeLambda") ? entrada.unidadeLambda : "A";
  const fwhmInstRaw = Object.hasOwn(entrada, "fwhmInst") ? entrada.fwhmInst : 0;

  if (unidadeFwhm !== "graus" && unidadeFwhm !== "rad") {
    return erroDrx('Unidade de FWHM inválida. Use "graus" ou "rad".');
  }
  if (modeloCorrecao !== "gaussiana" && modeloCorrecao !== "lorentziana") {
    return erroDrx('Modelo de correção inválido. Use "gaussiana" ou "lorentziana".');
  }

  const resLambda = resolverComprimentoOnda(fonteRadiacao, entrada.lambdaManual, unidadeLambda);
  if (!resLambda.valido) {
    return erroDrx(resLambda.erro);
  }
  const { lambdaA, lambdaNm } = resLambda;

  const doisTheta = parseNumeroEstrito(entrada.doisTheta);
  if (!Number.isFinite(doisTheta) || doisTheta <= 0 || doisTheta >= 180) {
    return erroDrx("Informe um ângulo 2θ válido estritamente entre 0° e 180°.");
  }

  const fwhmObsVal = parseNumeroEstrito(entrada.fwhmObs);
  if (!Number.isFinite(fwhmObsVal) || fwhmObsVal <= 0) {
    return erroDrx("Informe uma largura observada (β_obs) válida e maior que zero.");
  }

  const fatorFormaK = parseNumeroEstrito(fatorFormaKRaw);
  if (!Number.isFinite(fatorFormaK) || fatorFormaK <= 0) {
    return erroDrx("Informe um fator de forma (K) válido e maior que zero.");
  }

  let fwhmInstVal = 0;
  const instNaoInformado =
    fwhmInstRaw === null ||
    fwhmInstRaw === undefined ||
    (typeof fwhmInstRaw === "string" && fwhmInstRaw.trim() === "");
  if (!instNaoInformado) {
    fwhmInstVal = parseNumeroEstrito(fwhmInstRaw);
    if (!Number.isFinite(fwhmInstVal) || fwhmInstVal < 0) {
      return erroDrx("O alargamento instrumental (β_inst) deve ser maior ou igual a zero.");
    }
  }

  if (fwhmInstVal > 0 && fwhmObsVal <= fwhmInstVal) {
    return erroDrx(
      "A largura observada (β_obs) deve ser estritamente maior que o alargamento instrumental (β_inst)."
    );
  }

  const fwhmObsRad = unidadeFwhm === "graus" ? (fwhmObsVal * Math.PI) / 180 : fwhmObsVal;
  const fwhmObsGraus = unidadeFwhm === "graus" ? fwhmObsVal : (fwhmObsVal * 180) / Math.PI;
  const fwhmInstRad = unidadeFwhm === "graus" ? (fwhmInstVal * Math.PI) / 180 : fwhmInstVal;
  const fwhmInstGraus = unidadeFwhm === "graus" ? fwhmInstVal : (fwhmInstVal * 180) / Math.PI;

  let fwhmEfetivaRad = fwhmObsRad;
  if (fwhmInstVal > 0) {
    if (modeloCorrecao === "gaussiana") {
      fwhmEfetivaRad = Math.sqrt(fwhmObsRad ** 2 - fwhmInstRad ** 2);
    } else {
      fwhmEfetivaRad = fwhmObsRad - fwhmInstRad;
    }
  }
  const fwhmEfetivaGraus = (fwhmEfetivaRad * 180) / Math.PI;

  const thetaGraus = doisTheta / 2;
  const thetaRad = (thetaGraus * Math.PI) / 180;
  const tamanhoNm = (fatorFormaK * lambdaNm) / (fwhmEfetivaRad * Math.cos(thetaRad));
  const tamanhoA = tamanhoNm * 10;
  const tamanhoUm = tamanhoNm / 1000;
  const espacamentoDA = lambdaA / (2 * Math.sin(thetaRad));
  const espacamentoDNm = espacamentoDA / 10;

  const alertas = [];
  if (fwhmInstRad === 0) {
    alertas.push(
      "Sem correção instrumental (β_inst = 0): o valor calculado é um limite inferior aparente e não desconta alargamento do difratômetro nem microdeformação."
    );
  }
  if (tamanhoNm > 100) {
    alertas.push(
      "Tamanho de cristalito acima de 100 nm: a equação de Scherrer perde sensibilidade nessa faixa devido ao predomínio do alargamento instrumental."
    );
  }
  if (fatorFormaK < 0.6 || fatorFormaK > 2.1) {
    alertas.push("Fator de forma K fora da faixa usual para cristalitos (0,62 a 2,08).");
  }

  return {
    valido: true,
    erro: null,
    alertas,
    fonteRadiacao,
    lambdaA,
    lambdaNm,
    doisThetaGraus: doisTheta,
    thetaGraus,
    modeloCorrecao,
    fatorFormaK,
    fwhmObsGraus,
    fwhmObsRad,
    fwhmInstGraus,
    fwhmInstRad,
    fwhmEfetivaGraus,
    fwhmEfetivaRad,
    tamanhoNm,
    tamanhoA,
    tamanhoUm,
    espacamentoDA,
    espacamentoDNm,
  };
}
