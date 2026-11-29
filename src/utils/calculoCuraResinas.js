export const EXEMPLOS_FIBRAS_PRESET = [
  { nome: "Fibra de Carbono PAN", densidadeGCm3: 1.78 },
  { nome: "Fibra de Vidro E", densidadeGCm3: 2.54 },
  { nome: "Fibra de Aramida", densidadeGCm3: 1.44 },
  { nome: "Sílica Fumada / Amorfa", densidadeGCm3: 2.2 },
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
 * Faz o parse de uma razão no formato "A : B" (ex: "100 : 13.0" ou "10 : 1").
 */
export function parseRazaoMassica(texto) {
  if (typeof texto !== "string") {
    return { valido: false, erro: 'Informe a razão no formato "A : B".' };
  }
  const partes = texto.split(":");
  if (partes.length !== 2) {
    return { valido: false, erro: 'Formato inválido de razão. Use exatamente um ":" (ex: 100 : 13).' };
  }
  const partesA = parseNumeroEstrito(partes[0]);
  const partesB = parseNumeroEstrito(partes[1]);
  if (!Number.isFinite(partesA) || partesA <= 0) {
    return { valido: false, erro: "O termo da Parte A na razão deve ser maior que zero." };
  }
  if (!Number.isFinite(partesB) || partesB <= 0) {
    return { valido: false, erro: "O termo da Parte B na razão deve ser maior que zero." };
  }

  return {
    valido: true,
    erro: null,
    partesA,
    partesB,
    phr: (partesB / partesA) * 100,
  };
}

function isNaoInformado(valor) {
  return (
    valor === undefined ||
    valor === null ||
    (typeof valor === "string" && valor.trim() === "")
  );
}

function erroCura(mensagem) {
  return {
    valido: false,
    erro: mensagem,
    alertas: [],
  };
}

/**
 * Calcula massa e volume de Parte A e Parte B para sistemas bicomponentes (massa, volume ou EEW/AHEW).
 */
export function calcularCuraResina(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroCura("Parâmetros de entrada inválidos.");
  }

  const modoRazao = Object.hasOwn(entrada, "modoRazao") ? entrada.modoRazao : "massa";
  const alvoTipo = Object.hasOwn(entrada, "alvoTipo") ? entrada.alvoTipo : "massa_total";
  const razaoVolumetricaDireta =
    typeof entrada.razaoVolumetricaDireta === "string" &&
    entrada.razaoVolumetricaDireta.trim() !== ""
      ? entrada.razaoVolumetricaDireta.trim()
      : null;

  if (modoRazao !== "massa" && modoRazao !== "volume" && modoRazao !== "estequiometrico") {
    return erroCura('Modo de razão inválido. Use "massa", "volume" ou "estequiometrico".');
  }
  if (
    alvoTipo !== "massa_total" &&
    alvoTipo !== "volume_total" &&
    alvoTipo !== "massa_parte_a"
  ) {
    return erroCura(
      'Tipo de alvo inválido. Use "massa_total", "volume_total" ou "massa_parte_a".'
    );
  }

  const alvoValor = parseNumeroEstrito(entrada.alvoValor);
  if (!Number.isFinite(alvoValor) || alvoValor <= 0) {
    return erroCura("Informe uma meta de batelada válida e maior que zero.");
  }

  let perdaPct = 0;
  if (!isNaoInformado(entrada.perdaPct)) {
    perdaPct = parseNumeroEstrito(entrada.perdaPct);
    if (!Number.isFinite(perdaPct) || perdaPct < 0) {
      return erroCura("A margem de perda (%) deve ser maior ou igual a zero.");
    }
  }
  const fatorPerda = 1 + perdaPct / 100;

  const exigeDensidades = modoRazao === "volume" || alvoTipo === "volume_total";

  let densidadeAGCm3 = null;
  if (isNaoInformado(entrada.densidadeA)) {
    if (exigeDensidades) {
      return erroCura("Informe a densidade da Parte A (ρA) maior que zero para cálculo em volume.");
    }
  } else {
    densidadeAGCm3 = parseNumeroEstrito(entrada.densidadeA);
    if (!Number.isFinite(densidadeAGCm3) || densidadeAGCm3 <= 0) {
      return erroCura("A densidade da Parte A (ρA) deve ser um número maior que zero.");
    }
  }

  let densidadeBGCm3 = null;
  if (isNaoInformado(entrada.densidadeB)) {
    if (exigeDensidades) {
      return erroCura("Informe a densidade da Parte B (ρB) maior que zero para cálculo em volume.");
    }
  } else {
    densidadeBGCm3 = parseNumeroEstrito(entrada.densidadeB);
    if (!Number.isFinite(densidadeBGCm3) || densidadeBGCm3 <= 0) {
      return erroCura("A densidade da Parte B (ρB) deve ser um número maior que zero.");
    }
  }

  let densidadeCuradaGCm3 = null;
  if (!isNaoInformado(entrada.densidadeCurada)) {
    densidadeCuradaGCm3 = parseNumeroEstrito(entrada.densidadeCurada);
    if (!Number.isFinite(densidadeCuradaGCm3) || densidadeCuradaGCm3 <= 0) {
      return erroCura("A densidade curada deve ser um número maior que zero.");
    }
  }

  const volumesDisponiveis = densidadeAGCm3 !== null && densidadeBGCm3 !== null;

  let phr = 0;
  let wtFracA = 0;
  let wtFracB = 0;
  let k = 1.0;

  if (modoRazao === "estequiometrico") {
    const eew = parseNumeroEstrito(entrada.eew);
    const ahew = parseNumeroEstrito(entrada.ahew);
    if (!Number.isFinite(eew) || eew <= 0) {
      return erroCura("Informe um EEW válido e maior que zero.");
    }
    if (!Number.isFinite(ahew) || ahew <= 0) {
      return erroCura("Informe um AHEW válido e maior que zero.");
    }
    if (!isNaoInformado(entrada.fatorEstequiometricoK)) {
      k = parseNumeroEstrito(entrada.fatorEstequiometricoK);
      if (!Number.isFinite(k) || k <= 0) {
        return erroCura("O fator estequiométrico (k) deve ser maior que zero.");
      }
    }
    phr = (ahew / eew) * 100 * k;
    wtFracA = 100 / (100 + phr);
    wtFracB = phr / (100 + phr);
  } else {
    const partesA = parseNumeroEstrito(entrada.partesA);
    const partesB = parseNumeroEstrito(entrada.partesB);
    if (!Number.isFinite(partesA) || partesA <= 0) {
      return erroCura("Informe a proporção da Parte A maior que zero.");
    }
    if (!Number.isFinite(partesB) || partesB <= 0) {
      return erroCura("Informe a proporção da Parte B maior que zero.");
    }

    if (modoRazao === "massa") {
      phr = (partesB / partesA) * 100;
      wtFracA = partesA / (partesA + partesB);
      wtFracB = partesB / (partesA + partesB);
    } else {
      const massaRelA = partesA * densidadeAGCm3;
      const massaRelB = partesB * densidadeBGCm3;
      phr = (massaRelB / massaRelA) * 100;
      wtFracA = massaRelA / (massaRelA + massaRelB);
      wtFracB = massaRelB / (massaRelA + massaRelB);
    }
  }

  const wtPctA = wtFracA * 100;
  const wtPctB = wtFracB * 100;
  const razaoMassaAPor1B = wtFracA / wtFracB;

  let densidadeMisturaLiquidaGCm3 = null;
  let volPctA = null;
  let volPctB = null;
  let razaoVolBPor100A = null;
  let razaoVolAPor1B = null;

  if (volumesDisponiveis) {
    const volRelA = wtFracA / densidadeAGCm3;
    const volRelB = wtFracB / densidadeBGCm3;
    const somaVolRel = volRelA + volRelB;
    densidadeMisturaLiquidaGCm3 = 1 / somaVolRel;
    const volFracA = volRelA / somaVolRel;
    const volFracB = volRelB / somaVolRel;
    volPctA = volFracA * 100;
    volPctB = volFracB * 100;
    razaoVolBPor100A = (phr / densidadeBGCm3) * densidadeAGCm3;
    razaoVolAPor1B = volFracA / volFracB;
  }

  const densidadeEfetivaMatrizGCm3 =
    densidadeCuradaGCm3 !== null ? densidadeCuradaGCm3 : densidadeMisturaLiquidaGCm3;

  const alvoComPerda = alvoValor * fatorPerda;
  let massaAG = 0;
  let massaBG = 0;
  let massaTotalG = 0;

  if (alvoTipo === "massa_total") {
    massaTotalG = alvoComPerda;
    massaAG = massaTotalG * wtFracA;
    massaBG = massaTotalG * wtFracB;
  } else if (alvoTipo === "massa_parte_a") {
    massaAG = alvoComPerda;
    massaBG = massaAG * (phr / 100);
    massaTotalG = massaAG + massaBG;
  } else {
    massaTotalG = alvoComPerda * densidadeMisturaLiquidaGCm3;
    massaAG = massaTotalG * wtFracA;
    massaBG = massaTotalG * wtFracB;
  }

  let volumeAMl = null;
  let volumeBMl = null;
  let volumeTotalMl = null;
  if (volumesDisponiveis) {
    volumeAMl = massaAG / densidadeAGCm3;
    volumeBMl = massaBG / densidadeBGCm3;
    volumeTotalMl = volumeAMl + volumeBMl;
  }

  const alertas = [];
  if (!volumesDisponiveis) {
    if (razaoVolumetricaDireta) {
      alertas.push(
        `Densidades individuais ρA e ρB não informadas: volumes por componente indisponíveis. O TDS informa razão volumétrica direta (${razaoVolumetricaDireta}); utilize pesagem gravimétrica ou informe ρA e ρB do lote.`
      );
    } else {
      alertas.push(
        "Densidades individuais ρA e ρB não informadas (ou incompletas): conversão volumétrica e volumes da batelada indisponíveis."
      );
    }
  }

  if (modoRazao === "estequiometrico" && (k < 0.85 || k > 1.15)) {
    alertas.push(
      "Desvio estequiométrico significativo (k fora de 0,85–1,15): excesso de resina ou endurecedor pode alterar Tg, reticulação e propriedades finais."
    );
  }

  return {
    valido: true,
    erro: null,
    alertas,
    modoRazao,
    alvoTipo,
    volumesDisponiveis,
    phr,
    razaoMassaAPor1B,
    wtPctA,
    wtPctB,
    razaoVolBPor100A,
    razaoVolAPor1B,
    volPctA,
    volPctB,
    razaoVolumetricaDireta,
    densidadeAGCm3,
    densidadeBGCm3,
    densidadeMisturaLiquidaGCm3,
    densidadeCuradaGCm3,
    densidadeEfetivaMatrizGCm3,
    perdaPct,
    fatorPerda,
    massaAG,
    massaBG,
    massaTotalG,
    volumeAMl,
    volumeBMl,
    volumeTotalMl,
  };
}

/**
 * Calcula conversão % wt <-> % vol e massas de fibra/carga e matriz polimérica
 * (com decomposição opcional da matriz em Parte A e Parte B).
 */
export function calcularFracaoFibraResina(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroCura("Parâmetros de entrada inválidos.");
  }

  const modoFracao = Object.hasOwn(entrada, "modoFracao") ? entrada.modoFracao : "vol";
  const alvoTipo = Object.hasOwn(entrada, "alvoTipo") ? entrada.alvoTipo : "volume_total";

  if (modoFracao !== "wt" && modoFracao !== "vol") {
    return erroCura('Modo de fração inválido. Use "wt" ou "vol".');
  }
  if (alvoTipo !== "massa_total" && alvoTipo !== "volume_total") {
    return erroCura('Tipo de alvo inválido. Use "massa_total" ou "volume_total".');
  }

  const fracaoFibraPct = parseNumeroEstrito(entrada.fracaoFibraPct);
  if (!Number.isFinite(fracaoFibraPct) || fracaoFibraPct < 0 || fracaoFibraPct > 100) {
    return erroCura("A fração de fibra/carga deve estar entre 0% e 100%.");
  }

  const rhoM = parseNumeroEstrito(entrada.densidadeMatriz);
  if (!Number.isFinite(rhoM) || rhoM <= 0) {
    return erroCura("Informe uma densidade válida e maior que zero para a matriz.");
  }

  const rhoF = parseNumeroEstrito(entrada.densidadeFibra);
  if (!Number.isFinite(rhoF) || rhoF <= 0) {
    return erroCura("Informe uma densidade válida e maior que zero para a fibra/carga.");
  }

  const alvoValor = parseNumeroEstrito(entrada.alvoValor);
  if (!Number.isFinite(alvoValor) || alvoValor <= 0) {
    return erroCura("Informe uma meta de batelada válida e maior que zero.");
  }

  let perdaPct = 0;
  if (!isNaoInformado(entrada.perdaPct)) {
    perdaPct = parseNumeroEstrito(entrada.perdaPct);
    if (!Number.isFinite(perdaPct) || perdaPct < 0) {
      return erroCura("A margem de perda (%) deve ser maior ou igual a zero.");
    }
  }
  const fatorPerda = 1 + perdaPct / 100;

  let phrEndurecedor = null;
  if (!isNaoInformado(entrada.phrEndurecedor)) {
    phrEndurecedor = parseNumeroEstrito(entrada.phrEndurecedor);
    if (!Number.isFinite(phrEndurecedor) || phrEndurecedor < 0) {
      return erroCura("O PHR do endurecedor deve ser maior ou igual a zero.");
    }
  }

  let rhoA = null;
  if (!isNaoInformado(entrada.densidadeA)) {
    rhoA = parseNumeroEstrito(entrada.densidadeA);
    if (!Number.isFinite(rhoA) || rhoA <= 0) {
      return erroCura("A densidade da Parte A (ρA) deve ser maior que zero.");
    }
  }

  let rhoB = null;
  if (!isNaoInformado(entrada.densidadeB)) {
    rhoB = parseNumeroEstrito(entrada.densidadeB);
    if (!Number.isFinite(rhoB) || rhoB <= 0) {
      return erroCura("A densidade da Parte B (ρB) deve ser maior que zero.");
    }
  }

  let wtFibra = 0;
  let wtMatriz = 0;
  let volFibra = 0;
  let volMatriz = 0;
  let densidadeCompositaGCm3 = 0;

  if (modoFracao === "wt") {
    wtFibra = fracaoFibraPct / 100;
    wtMatriz = 1 - wtFibra;
    densidadeCompositaGCm3 = 1 / (wtFibra / rhoF + wtMatriz / rhoM);
    volFibra = (wtFibra / rhoF) * densidadeCompositaGCm3;
    volMatriz = 1 - volFibra;
  } else {
    volFibra = fracaoFibraPct / 100;
    volMatriz = 1 - volFibra;
    densidadeCompositaGCm3 = volFibra * rhoF + volMatriz * rhoM;
    wtFibra = (volFibra * rhoF) / densidadeCompositaGCm3;
    wtMatriz = 1 - wtFibra;
  }

  const wtFibraPct = wtFibra * 100;
  const wtMatrizPct = wtMatriz * 100;
  const volFibraPct = volFibra * 100;
  const volMatrizPct = volMatriz * 100;

  const alvoComPerda = alvoValor * fatorPerda;
  let massaTotalG = 0;
  let volumeTotalCm3 = 0;

  if (alvoTipo === "massa_total") {
    massaTotalG = alvoComPerda;
    volumeTotalCm3 = massaTotalG / densidadeCompositaGCm3;
  } else {
    volumeTotalCm3 = alvoComPerda;
    massaTotalG = volumeTotalCm3 * densidadeCompositaGCm3;
  }

  const massaFibraG = massaTotalG * wtFibra;
  const volumeFibraCm3 = massaFibraG / rhoF;
  const massaMatrizG = massaTotalG * wtMatriz;
  const volumeMatrizCm3 = massaMatrizG / rhoM;

  let massaParteAG = null;
  let massaParteBG = null;
  let volumeParteAMl = null;
  let volumeParteBMl = null;

  if (phrEndurecedor !== null) {
    massaParteAG = massaMatrizG * (100 / (100 + phrEndurecedor));
    massaParteBG = massaMatrizG - massaParteAG;
    volumeParteAMl = rhoA !== null ? massaParteAG / rhoA : null;
    volumeParteBMl = rhoB !== null ? massaParteBG / rhoB : null;
  }

  const alertas = [];
  if (volFibraPct > 70) {
    alertas.push(
      "Fração volumétrica de fibra/carga acima de 70%: excede o limite prático de empacotamento geométrico da maioria dos reforços, com alto risco de vazios e molhamento insuficiente da matriz."
    );
  }

  return {
    valido: true,
    erro: null,
    alertas,
    modoFracao,
    wtFibraPct,
    wtMatrizPct,
    volFibraPct,
    volMatrizPct,
    densidadeCompositaGCm3,
    perdaPct,
    fatorPerda,
    massaTotalG,
    volumeTotalCm3,
    massaFibraG,
    volumeFibraCm3,
    massaMatrizG,
    volumeMatrizCm3,
    phrEndurecedor,
    massaParteAG,
    massaParteBG,
    volumeParteAMl,
    volumeParteBMl,
  };
}
