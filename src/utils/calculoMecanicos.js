export const GRAVIDADE_PADRAO = 9.80665;

const FATORES_FORCA_N = {
  N: 1,
  kN: 1000,
  kgf: GRAVIDADE_PADRAO,
};

const FATORES_COMPRIMENTO_M = {
  mm: 1e-3,
  cm: 1e-2,
  m: 1,
};

const FATORES_TENSAO_PA = {
  Pa: 1,
  MPa: 1e6,
  GPa: 1e9,
  "kgf/mm2": GRAVIDADE_PADRAO * 1e6,
};

const FATORES_DEFORMACAO = {
  fracao: 1,
  pct: 0.01,
};

export const EXEMPLOS_MECANICOS_PRESET = [
  {
    nome: "Aço 1020 circular (elástico)",
    tipoEnsaio: "tracao",
    geometria: "circular",
    unidadeDimensao: "mm",
    diametro: "12.5",
    largura: "12.5",
    espessura: "4.0",
    diametroExterno: "20",
    diametroInterno: "14",
    unidadeForca: "N",
    forca: "25000",
    unidadeComprimento: "mm",
    comprimentoInicial: "50",
    modoDeformacao: "deltaL",
    deformacaoValor: "0.049",
  },
  {
    nome: "Al 6061 retangular (plástico)",
    tipoEnsaio: "tracao",
    geometria: "retangular",
    unidadeDimensao: "cm",
    diametro: "1.25",
    largura: "1.25",
    espessura: "0.40",
    diametroExterno: "2.0",
    diametroInterno: "1.4",
    unidadeForca: "kN",
    forca: "14.5",
    unidadeComprimento: "cm",
    comprimentoInicial: "5.00",
    modoDeformacao: "comprimentoFinal",
    deformacaoValor: "5.40",
  },
  {
    nome: "Compressão tubular (kgf/mm)",
    tipoEnsaio: "compressao",
    geometria: "tubular",
    unidadeDimensao: "mm",
    diametro: "20",
    largura: "12",
    espessura: "4",
    diametroExterno: "20",
    diametroInterno: "14",
    unidadeForca: "kgf",
    forca: "3500",
    unidadeComprimento: "mm",
    comprimentoInicial: "30",
    modoDeformacao: "deltaL",
    deformacaoValor: "0.09",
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

/**
 * Converte força entre "N", "kN" e "kgf".
 */
export function converterForca(valor, unidadeOrigem = "N", unidadeDestino = "N") {
  if (!Object.hasOwn(FATORES_FORCA_N, unidadeOrigem)) {
    return { valido: false, erro: `Unidade de força de origem inválida: "${unidadeOrigem}".` };
  }
  if (!Object.hasOwn(FATORES_FORCA_N, unidadeDestino)) {
    return { valido: false, erro: `Unidade de força de destino inválida: "${unidadeDestino}".` };
  }
  const num = parseNumeroEstrito(valor);
  if (!Number.isFinite(num)) {
    return { valido: false, erro: "Informe um valor numérico válido para a força." };
  }

  const valorN = num * FATORES_FORCA_N[unidadeOrigem];
  const valorConvertido = valorN / FATORES_FORCA_N[unidadeDestino];

  return {
    valido: true,
    erro: null,
    unidadeOrigem,
    unidadeDestino,
    valorConvertido,
    valorN,
    valorKN: valorN / 1000,
    valorKgf: valorN / GRAVIDADE_PADRAO,
  };
}

/**
 * Converte tensão entre "Pa", "MPa", "GPa" e "kgf/mm2".
 */
export function converterTensao(valor, unidadeOrigem = "MPa", unidadeDestino = "Pa") {
  if (!Object.hasOwn(FATORES_TENSAO_PA, unidadeOrigem)) {
    return { valido: false, erro: `Unidade de tensão de origem inválida: "${unidadeOrigem}".` };
  }
  if (!Object.hasOwn(FATORES_TENSAO_PA, unidadeDestino)) {
    return { valido: false, erro: `Unidade de tensão de destino inválida: "${unidadeDestino}".` };
  }
  const num = parseNumeroEstrito(valor);
  if (!Number.isFinite(num)) {
    return { valido: false, erro: "Informe um valor numérico válido para a tensão." };
  }

  const valorPa = num * FATORES_TENSAO_PA[unidadeOrigem];
  const valorConvertido = valorPa / FATORES_TENSAO_PA[unidadeDestino];

  return {
    valido: true,
    erro: null,
    unidadeOrigem,
    unidadeDestino,
    valorConvertido,
    valorPa,
    valorMPa: valorPa / 1e6,
    valorGPa: valorPa / 1e9,
    valorKgfMm2: valorPa / FATORES_TENSAO_PA["kgf/mm2"],
  };
}

/**
 * Calcula área da seção transversal para geometrias circular, retangular ou tubular.
 */
export function calcularAreaSecao(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return { valido: false, erro: "Parâmetros da seção inválidos." };
  }

  const {
    geometria,
    unidadeDimensao = "mm",
    diametro,
    largura,
    espessura,
    diametroExterno,
    diametroInterno,
  } = entrada;

  if (!Object.hasOwn(FATORES_COMPRIMENTO_M, unidadeDimensao)) {
    return { valido: false, erro: `Unidade de dimensão inválida: "${unidadeDimensao}".` };
  }

  const fatorM = FATORES_COMPRIMENTO_M[unidadeDimensao];
  const fatorMm = fatorM * 1000;
  let areaM2 = NaN;
  let espessuraParedeMm = null;

  if (geometria === "circular") {
    const d = parseNumeroEstrito(diametro);
    if (!Number.isFinite(d) || d <= 0) {
      return { valido: false, erro: "Informe um diâmetro (d) válido e maior que zero." };
    }
    const dM = d * fatorM;
    areaM2 = (Math.PI * dM * dM) / 4;
  } else if (geometria === "retangular") {
    const b = parseNumeroEstrito(largura);
    const h = parseNumeroEstrito(espessura);
    if (!Number.isFinite(b) || b <= 0) {
      return { valido: false, erro: "Informe uma largura (b) válida e maior que zero." };
    }
    if (!Number.isFinite(h) || h <= 0) {
      return { valido: false, erro: "Informe uma espessura (h) válida e maior que zero." };
    }
    areaM2 = b * fatorM * (h * fatorM);
  } else if (geometria === "tubular") {
    const dExt = parseNumeroEstrito(diametroExterno);
    const dInt = parseNumeroEstrito(diametroInterno);
    if (!Number.isFinite(dExt) || dExt <= 0) {
      return { valido: false, erro: "Informe um diâmetro externo (D_ext) válido e maior que zero." };
    }
    if (!Number.isFinite(dInt) || dInt < 0) {
      return { valido: false, erro: "Informe um diâmetro interno (D_int) válido (maior ou igual a zero)." };
    }
    if (dExt <= dInt) {
      return { valido: false, erro: "O diâmetro externo (D_ext) deve ser maior que o diâmetro interno (D_int)." };
    }
    const dExtM = dExt * fatorM;
    const dIntM = dInt * fatorM;
    areaM2 = (Math.PI * (dExtM * dExtM - dIntM * dIntM)) / 4;
    espessuraParedeMm = ((dExt - dInt) * fatorMm) / 2;
  } else {
    return { valido: false, erro: 'Geometria inválida. Use "circular", "retangular" ou "tubular".' };
  }

  return {
    valido: true,
    erro: null,
    geometria,
    areaM2,
    areaMm2: areaM2 * 1e6,
    areaCm2: areaM2 * 1e4,
    espessuraParedeMm,
  };
}

function erroEnsaio(mensagem) {
  return {
    valido: false,
    erro: mensagem,
    alertas: [],
  };
}

/**
 * Calcula tensões, deformações (engenharia e verdadeira), área instantânea e módulo de Young.
 */
export function calcularEnsaioMecanico(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroEnsaio("Parâmetros de entrada inválidos.");
  }

  const tipoEnsaio = Object.hasOwn(entrada, "tipoEnsaio") ? entrada.tipoEnsaio : "tracao";
  const geometria = Object.hasOwn(entrada, "geometria") ? entrada.geometria : "circular";
  const unidadeDimensao = Object.hasOwn(entrada, "unidadeDimensao") ? entrada.unidadeDimensao : "mm";
  const unidadeForca = Object.hasOwn(entrada, "unidadeForca") ? entrada.unidadeForca : "N";
  const modoDeformacao = Object.hasOwn(entrada, "modoDeformacao") ? entrada.modoDeformacao : "deltaL";
  const unidadeComprimento = Object.hasOwn(entrada, "unidadeComprimento") ? entrada.unidadeComprimento : "mm";

  if (tipoEnsaio !== "tracao" && tipoEnsaio !== "compressao") {
    return erroEnsaio('Tipo de ensaio inválido. Use "tracao" ou "compressao".');
  }
  if (!Object.hasOwn(FATORES_COMPRIMENTO_M, unidadeComprimento)) {
    return erroEnsaio('Unidade de comprimento inválida. Use "mm", "cm" ou "m".');
  }
  if (modoDeformacao !== "deltaL" && modoDeformacao !== "comprimentoFinal") {
    return erroEnsaio('Modo de deformação inválido. Use "deltaL" ou "comprimentoFinal".');
  }

  const secao = calcularAreaSecao({
    geometria,
    unidadeDimensao,
    diametro: entrada.diametro,
    largura: entrada.largura,
    espessura: entrada.espessura,
    diametroExterno: entrada.diametroExterno,
    diametroInterno: entrada.diametroInterno,
  });
  if (!secao.valido) {
    return erroEnsaio(secao.erro);
  }

  const resForca = converterForca(entrada.forca, unidadeForca, "N");
  if (!resForca.valido) {
    return erroEnsaio(resForca.erro);
  }
  if (resForca.valorN < 0) {
    return erroEnsaio("A força aplicada (F) deve ser maior ou igual a zero.");
  }

  const l0Bruto = parseNumeroEstrito(entrada.comprimentoInicial);
  if (!Number.isFinite(l0Bruto) || l0Bruto <= 0) {
    return erroEnsaio("Informe um comprimento inicial (L0) válido e maior que zero.");
  }

  const defBruto = parseNumeroEstrito(entrada.deformacaoValor);
  if (!Number.isFinite(defBruto)) {
    return erroEnsaio("Informe um valor numérico válido para a deformação/comprimento.");
  }

  const fatorCompM = FATORES_COMPRIMENTO_M[unidadeComprimento];
  const L0M = l0Bruto * fatorCompM;
  const defM = defBruto * fatorCompM;

  let deltaLM = 0;
  let LfM = 0;

  if (modoDeformacao === "deltaL") {
    deltaLM = defM;
    if (deltaLM < 0) {
      return erroEnsaio("A variação de comprimento (ΔL) deve ser maior ou igual a zero.");
    }
    if (tipoEnsaio === "tracao") {
      LfM = L0M + deltaLM;
    } else {
      if (deltaLM >= L0M) {
        return erroEnsaio("Na compressão, o encurtamento (ΔL) deve ser menor que o comprimento inicial (L0).");
      }
      LfM = L0M - deltaLM;
    }
  } else {
    LfM = defM;
    if (tipoEnsaio === "tracao") {
      if (LfM < L0M) {
        return erroEnsaio("Na tração, o comprimento final (Lf) deve ser maior ou igual ao inicial (L0).");
      }
      deltaLM = LfM - L0M;
    } else {
      if (LfM <= 0 || LfM > L0M) {
        return erroEnsaio("Na compressão, o comprimento final (Lf) deve estar entre 0 (exclusivo) e L0.");
      }
      deltaLM = L0M - LfM;
    }
  }

  const forcaN = resForca.valorN;
  const areaInicialM2 = secao.areaM2;
  const deformacaoEng = deltaLM / L0M;
  const deformacaoEngPct = deformacaoEng * 100;
  const tensaoEngPa = forcaN / areaInicialM2;

  let areaInstantaneaM2 = areaInicialM2;
  let deformacaoVerd = 0;
  let tensaoVerdPa = tensaoEngPa;

  if (tipoEnsaio === "tracao") {
    areaInstantaneaM2 = areaInicialM2 / (1 + deformacaoEng);
    deformacaoVerd = Math.log(1 + deformacaoEng);
    tensaoVerdPa = tensaoEngPa * (1 + deformacaoEng);
  } else {
    areaInstantaneaM2 = areaInicialM2 / (1 - deformacaoEng);
    deformacaoVerd = -Math.log(1 - deformacaoEng);
    tensaoVerdPa = tensaoEngPa * (1 - deformacaoEng);
  }

  let moduloYoungPa = null;
  let moduloYoungMPa = null;
  let moduloYoungGPa = null;
  if (deformacaoEng > 0) {
    moduloYoungPa = tensaoEngPa / deformacaoEng;
    moduloYoungMPa = moduloYoungPa / 1e6;
    moduloYoungGPa = moduloYoungPa / 1e9;
  }

  const alertas = [];
  if (deformacaoEng > 0.02) {
    alertas.push(
      "Deformação acima de 2%: E = σ_eng / e representa o módulo secante/aparente fora do regime elástico linear típico de metais e cerâmicas."
    );
  }
  if (tipoEnsaio === "tracao" && deformacaoEng > 0.25) {
    alertas.push(
      "Deformação de tração acima de 25%: σ_verd = σ_eng(1 + e) assume deformação uniforme (válida apenas antes da estricção/pescoço)."
    );
  }
  if (tipoEnsaio === "compressao" && deformacaoEng > 0.20) {
    alertas.push(
      "Deformação de compressão acima de 20%: σ_verd = σ_eng(1 - e_c) assume volume constante sem atrito nos pratos ou embarrilamento."
    );
  }

  return {
    valido: true,
    erro: null,
    alertas,
    tipoEnsaio,
    geometria,
    entradasSI: {
      forcaN,
      areaInicialM2,
      comprimentoInicialM: L0M,
      comprimentoFinalM: LfM,
      deltaLM,
    },
    areaInicialM2,
    areaInicialMm2: secao.areaMm2,
    areaInicialCm2: secao.areaCm2,
    areaInstantaneaM2,
    areaInstantaneaMm2: areaInstantaneaM2 * 1e6,
    espessuraParedeMm: secao.espessuraParedeMm,
    comprimentoInicialMm: L0M * 1000,
    comprimentoFinalMm: LfM * 1000,
    deltaLMm: deltaLM * 1000,
    deformacaoEng,
    deformacaoEngPct,
    deformacaoVerd,
    deformacaoVerdPct: deformacaoVerd * 100,
    tensaoEngPa,
    tensaoEngMPa: tensaoEngPa / 1e6,
    tensaoEngGPa: tensaoEngPa / 1e9,
    tensaoEngKgfMm2: tensaoEngPa / FATORES_TENSAO_PA["kgf/mm2"],
    tensaoVerdPa,
    tensaoVerdMPa: tensaoVerdPa / 1e6,
    tensaoVerdGPa: tensaoVerdPa / 1e9,
    tensaoVerdKgfMm2: tensaoVerdPa / FATORES_TENSAO_PA["kgf/mm2"],
    moduloYoungPa,
    moduloYoungMPa,
    moduloYoungGPa,
  };
}

/**
 * Converte diretamente entre tensão/deformação de engenharia e verdadeira.
 */
export function converterEngenhariaVerdadeira(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return { valido: false, erro: "Parâmetros de entrada inválidos." };
  }

  const tipoEnsaio = Object.hasOwn(entrada, "tipoEnsaio") ? entrada.tipoEnsaio : "tracao";
  const direcao = Object.hasOwn(entrada, "direcao") ? entrada.direcao : "eng_para_verd";
  const unidadeTensao = Object.hasOwn(entrada, "unidadeTensao") ? entrada.unidadeTensao : "MPa";
  const unidadeDeformacao = Object.hasOwn(entrada, "unidadeDeformacao") ? entrada.unidadeDeformacao : "fracao";

  if (tipoEnsaio !== "tracao" && tipoEnsaio !== "compressao") {
    return { valido: false, erro: 'Tipo de ensaio inválido. Use "tracao" ou "compressao".' };
  }
  if (direcao !== "eng_para_verd" && direcao !== "verd_para_eng") {
    return { valido: false, erro: 'Direção inválida. Use "eng_para_verd" ou "verd_para_eng".' };
  }
  if (!Object.hasOwn(FATORES_DEFORMACAO, unidadeDeformacao)) {
    return { valido: false, erro: 'Unidade de deformação inválida. Use "fracao" ou "pct".' };
  }

  const resTensao = converterTensao(entrada.tensao, unidadeTensao, "Pa");
  if (!resTensao.valido) {
    return { valido: false, erro: resTensao.erro };
  }
  if (resTensao.valorPa < 0) {
    return { valido: false, erro: "A tensão deve ser maior ou igual a zero." };
  }

  const defNum = parseNumeroEstrito(entrada.deformacao);
  if (!Number.isFinite(defNum) || defNum < 0) {
    return { valido: false, erro: "A deformação deve ser um número maior ou igual a zero." };
  }

  const defAdim = defNum * FATORES_DEFORMACAO[unidadeDeformacao];

  if (tipoEnsaio === "compressao" && direcao === "eng_para_verd" && defAdim >= 1) {
    return {
      valido: false,
      erro: "Na compressão, a deformação de engenharia (e_c) deve ser menor que 1 (100%).",
    };
  }

  let deformacaoEng = 0;
  let deformacaoVerd = 0;
  let tensaoEngPa = 0;
  let tensaoVerdPa = 0;

  if (direcao === "eng_para_verd") {
    deformacaoEng = defAdim;
    tensaoEngPa = resTensao.valorPa;
    if (tipoEnsaio === "tracao") {
      deformacaoVerd = Math.log(1 + deformacaoEng);
      tensaoVerdPa = tensaoEngPa * (1 + deformacaoEng);
    } else {
      deformacaoVerd = -Math.log(1 - deformacaoEng);
      tensaoVerdPa = tensaoEngPa * (1 - deformacaoEng);
    }
  } else {
    deformacaoVerd = defAdim;
    tensaoVerdPa = resTensao.valorPa;
    if (tipoEnsaio === "tracao") {
      deformacaoEng = Math.exp(deformacaoVerd) - 1;
      tensaoEngPa = tensaoVerdPa * Math.exp(-deformacaoVerd);
    } else {
      deformacaoEng = 1 - Math.exp(-deformacaoVerd);
      tensaoEngPa = tensaoVerdPa * Math.exp(deformacaoVerd);
    }
  }

  return {
    valido: true,
    erro: null,
    tipoEnsaio,
    direcao,
    tensaoEngPa,
    tensaoEngMPa: tensaoEngPa / 1e6,
    tensaoEngGPa: tensaoEngPa / 1e9,
    tensaoEngKgfMm2: tensaoEngPa / FATORES_TENSAO_PA["kgf/mm2"],
    tensaoVerdPa,
    tensaoVerdMPa: tensaoVerdPa / 1e6,
    tensaoVerdGPa: tensaoVerdPa / 1e9,
    tensaoVerdKgfMm2: tensaoVerdPa / FATORES_TENSAO_PA["kgf/mm2"],
    deformacaoEng,
    deformacaoEngPct: deformacaoEng * 100,
    deformacaoVerd,
    deformacaoVerdPct: deformacaoVerd * 100,
  };
}
