const FATORES_MASSA_KG = {
  g: 1e-3,
  mg: 1e-6,
  kg: 1,
};

const FATORES_DENSIDADE_KG_M3 = {
  "g/cm3": 1000,
  "kg/m3": 1,
};

const KELL_A0 = 999.83952;
const KELL_A1 = 16.945176;
const KELL_A2 = -7.9870401e-3;
const KELL_A3 = -46.170461e-6;
const KELL_A4 = 105.56302e-9;
const KELL_A5 = -280.54253e-12;
const KELL_B1 = 16.879850e-3;

export const LIQUIDOS_IMERSAO_PRESET = [
  { nome: "Água destilada", modoLiquido: "agua", densidadeGCm3: null },
  { nome: "Etanol absoluto", modoLiquido: "manual", densidadeGCm3: 0.789 },
  { nome: "Isopropanol", modoLiquido: "manual", densidadeGCm3: 0.786 },
  { nome: "Querosene", modoLiquido: "manual", densidadeGCm3: 0.810 },
  { nome: "Xileno", modoLiquido: "manual", densidadeGCm3: 0.860 },
];

export const MATERIAIS_DENSIDADE_TEORICA_PRESET = [
  { nome: "Alumina α-Al₂O₃", densidadeGCm3: 3.987 },
  { nome: "Zircônia Y-TZP", densidadeGCm3: 6.080 },
  { nome: "Carbeto de Silício", densidadeGCm3: 3.210 },
  { nome: "Nitreto de Silício", densidadeGCm3: 3.200 },
  { nome: "Sílica vítrea", densidadeGCm3: 2.203 },
  { nome: "Aço inox 316L", densidadeGCm3: 7.990 },
  { nome: "Liga Ti-6Al-4V", densidadeGCm3: 4.430 },
  { nome: "Alumínio", densidadeGCm3: 2.700 },
  { nome: "Cobre", densidadeGCm3: 8.960 },
];

export const EXEMPLOS_ARQUIMEDES_PRESET = [
  {
    nome: "Alumina porosa (23 °C)",
    unidadeMassa: "g",
    unidadeDensidade: "g/cm3",
    modoLiquido: "agua",
    temperaturaAgua: "23",
    unidadeTemperatura: "C",
    densidadeLiquido: "",
    massaSeca: "12.2400",
    massaUmida: "12.5160",
    massaImersa: "9.0740",
    densidadeTeorica: "3.987",
  },
  {
    nome: "Aço 316L denso (20 °C)",
    unidadeMassa: "g",
    unidadeDensidade: "g/cm3",
    modoLiquido: "agua",
    temperaturaAgua: "20",
    unidadeTemperatura: "C",
    densidadeLiquido: "",
    massaSeca: "25.4800",
    massaUmida: "25.4800",
    massaImersa: "22.2880",
    densidadeTeorica: "7.990",
  },
  {
    nome: "Amostra em mg no Etanol",
    unidadeMassa: "mg",
    unidadeDensidade: "g/cm3",
    modoLiquido: "manual",
    temperaturaAgua: "20",
    unidadeTemperatura: "C",
    densidadeLiquido: "0.789",
    massaSeca: "450.0",
    massaUmida: "462.0",
    massaImersa: "336.0",
    densidadeTeorica: "3.210",
  },
];

function converterNumeroEstrito(valor) {
  if (typeof valor === "number") {
    return Number.isFinite(valor) ? valor : NaN;
  }
  if (typeof valor !== "string") {
    return NaN;
  }
  const limpo = valor.trim().replace(",", ".");
  if (!limpo || limpo === "-" || limpo === "." || limpo === "-.") {
    return NaN;
  }
  const num = Number(limpo);
  return Number.isFinite(num) ? num : NaN;
}

function isNaoInformado(valor) {
  return (
    valor === undefined ||
    valor === null ||
    (typeof valor === "string" && valor.trim() === "")
  );
}

/**
 * Converte massa para kg (SI) aceitando "g", "mg" ou "kg".
 */
export function converterMassaParaKg(valor, unidade = "g") {
  if (!Object.hasOwn(FATORES_MASSA_KG, unidade)) return NaN;
  const num = converterNumeroEstrito(valor);
  if (!Number.isFinite(num)) return NaN;
  return num * FATORES_MASSA_KG[unidade];
}

/**
 * Converte densidade para kg/m³ (SI) aceitando "g/cm3" ou "kg/m3".
 */
export function converterDensidadeParaKgM3(valor, unidade = "g/cm3") {
  if (!Object.hasOwn(FATORES_DENSIDADE_KG_M3, unidade)) return NaN;
  const num = converterNumeroEstrito(valor);
  if (!Number.isFinite(num)) return NaN;
  return num * FATORES_DENSIDADE_KG_M3[unidade];
}

/**
 * Converte temperatura para °C aceitando "C" ou "K".
 */
export function converterTemperaturaParaC(valor, unidade = "C") {
  if (unidade !== "C" && unidade !== "K") return NaN;
  const num = converterNumeroEstrito(valor);
  if (!Number.isFinite(num)) return NaN;
  return unidade === "K" ? num - 273.15 : num;
}

/**
 * Calcula a densidade da água líquida livre de ar entre 0 °C e 100 °C
 * usando a equação de Kell (1975).
 */
export function calcularDensidadeAgua(temperatura, unidadeTemperatura = "C") {
  if (unidadeTemperatura !== "C" && unidadeTemperatura !== "K") {
    return {
      valido: false,
      erro: 'Unidade de temperatura inválida. Use "C" ou "K".',
    };
  }

  const numBruto = converterNumeroEstrito(temperatura);
  const tC = converterTemperaturaParaC(temperatura, unidadeTemperatura);
  if (!Number.isFinite(numBruto) || !Number.isFinite(tC)) {
    return {
      valido: false,
      erro: "Informe uma temperatura numérica válida para a água.",
    };
  }

  if (tC < 0 || tC > 100) {
    return {
      valido: false,
      erro: "Temperatura fora da faixa válida para água líquida (0 °C a 100 °C / 273,15 K a 373,15 K).",
    };
  }

  const numerador =
    KELL_A0 +
    tC * (KELL_A1 + tC * (KELL_A2 + tC * (KELL_A3 + tC * (KELL_A4 + tC * KELL_A5))));
  const densidadeKgM3 = numerador / (1 + KELL_B1 * tC);
  const densidadeGCm3 = densidadeKgM3 / 1000;
  const temperaturaK = unidadeTemperatura === "K" ? numBruto : tC + 273.15;

  return {
    valido: true,
    erro: null,
    temperaturaC: tC,
    temperaturaK,
    densidadeKgM3,
    densidadeGCm3,
    modelo: "Kell (1975)",
  };
}

function erroArquimedes(mensagem) {
  return {
    valido: false,
    erro: mensagem,
    alertas: [],
  };
}

/**
 * Calcula densidade aparente, densidade da porção impermeável, volumes,
 * porosidade aparente, absorção e métricas relativas à densidade teórica (ASTM C20 / C373).
 */
export function calcularArquimedes(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroArquimedes("Parâmetros de entrada inválidos.");
  }

  const unidadeMassa = Object.hasOwn(entrada, "unidadeMassa") ? entrada.unidadeMassa : "g";
  const unidadeDensidade = Object.hasOwn(entrada, "unidadeDensidade")
    ? entrada.unidadeDensidade
    : "g/cm3";
  const unidadeTemperatura = Object.hasOwn(entrada, "unidadeTemperatura")
    ? entrada.unidadeTemperatura
    : "C";
  const modoLiquido = Object.hasOwn(entrada, "modoLiquido") ? entrada.modoLiquido : "agua";

  if (!Object.hasOwn(FATORES_MASSA_KG, unidadeMassa)) {
    return erroArquimedes('Unidade de massa inválida. Use "g", "mg" ou "kg".');
  }
  if (!Object.hasOwn(FATORES_DENSIDADE_KG_M3, unidadeDensidade)) {
    return erroArquimedes('Unidade de densidade inválida. Use "g/cm3" ou "kg/m3".');
  }
  if (unidadeTemperatura !== "C" && unidadeTemperatura !== "K") {
    return erroArquimedes('Unidade de temperatura inválida. Use "C" ou "K".');
  }
  if (modoLiquido !== "agua" && modoLiquido !== "manual") {
    return erroArquimedes('Modo de líquido inválido. Use "agua" ou "manual".');
  }

  let rhoL = NaN;
  let temperaturaAguaC = null;
  let temperaturaAguaK = null;

  if (modoLiquido === "agua") {
    const tempEntrada = Object.hasOwn(entrada, "temperaturaAgua")
      ? entrada.temperaturaAgua
      : 20;
    const resAgua = calcularDensidadeAgua(tempEntrada, unidadeTemperatura);
    if (!resAgua.valido) {
      return erroArquimedes(resAgua.erro);
    }
    rhoL = resAgua.densidadeKgM3;
    temperaturaAguaC = resAgua.temperaturaC;
    temperaturaAguaK = resAgua.temperaturaK;
  } else {
    rhoL = converterDensidadeParaKgM3(entrada.densidadeLiquido, unidadeDensidade);
    if (!Number.isFinite(rhoL) || rhoL <= 0) {
      return erroArquimedes("Informe uma densidade válida e maior que zero para o líquido de imersão.");
    }
  }

  const D = converterMassaParaKg(entrada.massaSeca, unidadeMassa);
  if (!Number.isFinite(D) || D <= 0) {
    return erroArquimedes("Informe uma massa seca (D) válida e maior que zero.");
  }

  const W = converterMassaParaKg(entrada.massaUmida, unidadeMassa);
  if (!Number.isFinite(W) || W < 0) {
    return erroArquimedes("Informe uma massa úmida/saturada (W) numérica válida.");
  }

  const S = converterMassaParaKg(entrada.massaImersa, unidadeMassa);
  if (!Number.isFinite(S) || S < 0) {
    return erroArquimedes("Informe uma massa imersa/suspensa (S) válida (maior ou igual a zero).");
  }

  if (W < D) {
    return erroArquimedes("A massa úmida/saturada (W) deve ser maior ou igual à massa seca (D).");
  }
  if (D <= S) {
    return erroArquimedes("A massa seca (D) deve ser estritamente maior que a massa imersa (S).");
  }
  if (W <= S) {
    return erroArquimedes("A massa úmida/saturada (W) deve ser estritamente maior que a massa imersa (S).");
  }

  const densidadeTeoricaInformada = !isNaoInformado(entrada.densidadeTeorica);
  let rhoTh = null;
  if (densidadeTeoricaInformada) {
    rhoTh = converterDensidadeParaKgM3(entrada.densidadeTeorica, unidadeDensidade);
    if (!Number.isFinite(rhoTh) || rhoTh <= 0) {
      return erroArquimedes("Informe uma densidade teórica (ρth) válida e maior que zero.");
    }
  }

  const volumeExteriorM3 = (W - S) / rhoL;
  const volumePorosAbertosM3 = (W - D) / rhoL;
  const volumeImpermeavelM3 = (D - S) / rhoL;

  const volumeExteriorCm3 = volumeExteriorM3 * 1e6;
  const volumePorosAbertosCm3 = volumePorosAbertosM3 * 1e6;
  const volumeImpermeavelCm3 = volumeImpermeavelM3 * 1e6;

  const densidadeAparenteKgM3 = D / volumeExteriorM3;
  const densidadeAparenteGCm3 = densidadeAparenteKgM3 / 1000;
  const densidadeSolidoAparenteKgM3 = D / volumeImpermeavelM3;
  const densidadeSolidoAparenteGCm3 = densidadeSolidoAparenteKgM3 / 1000;
  const densidadeRelativaAparente = D / (D - S);

  const porosidadeAparentePct = ((W - D) / (W - S)) * 100;
  const absorcaoLiquidoPct = ((W - D) / D) * 100;

  const alertas = [];
  let densificacaoPct = null;
  let porosidadeTotalPct = null;
  let porosidadeFechadaPct = null;
  let densidadeTeoricaKgM3 = null;
  let densidadeTeoricaGCm3 = null;

  if (densidadeTeoricaInformada) {
    densidadeTeoricaKgM3 = rhoTh;
    densidadeTeoricaGCm3 = rhoTh / 1000;
    densificacaoPct = (densidadeAparenteKgM3 / rhoTh) * 100;
    porosidadeTotalPct = (1 - densidadeAparenteKgM3 / rhoTh) * 100;
    porosidadeFechadaPct = porosidadeTotalPct - porosidadeAparentePct;

    if (densidadeAparenteKgM3 > rhoTh) {
      alertas.push(
        "Densidade aparente (ρb) excede a densidade teórica (ρth), resultando em densificação > 100% e porosidade total negativa. Verifique possíveis erros de pesagem (D, W, S), bolhas de ar ou valor subestimado de ρth."
      );
    } else if (densidadeSolidoAparenteKgM3 > rhoTh) {
      alertas.push(
        "Densidade da porção impermeável (ρa) excede a densidade teórica (ρth), resultando em porosidade fechada negativa (PF < 0). Verifique a exatidão de ρth ou possíveis erros experimentais na pesagem saturada/imersa (W, S)."
      );
    }
  }

  return {
    valido: true,
    erro: null,
    alertas,
    entradasSI: {
      massaSecaKg: D,
      massaUmidaKg: W,
      massaImersaKg: S,
      densidadeLiquidoKgM3: rhoL,
      densidadeTeoricaKgM3,
      temperaturaAguaC,
      temperaturaAguaK,
    },
    volumeExteriorM3,
    volumeExteriorCm3,
    volumePorosAbertosM3,
    volumePorosAbertosCm3,
    volumeImpermeavelM3,
    volumeImpermeavelCm3,
    densidadeAparenteKgM3,
    densidadeAparenteGCm3,
    densidadeSolidoAparenteKgM3,
    densidadeSolidoAparenteGCm3,
    densidadeRelativaAparente,
    densidadeLiquidoKgM3: rhoL,
    densidadeLiquidoGCm3: rhoL / 1000,
    porosidadeAparentePct,
    absorcaoLiquidoPct,
    densidadeTeoricaInformada,
    densidadeTeoricaKgM3,
    densidadeTeoricaGCm3,
    densificacaoPct,
    porosidadeTotalPct,
    porosidadeFechadaPct,
  };
}
