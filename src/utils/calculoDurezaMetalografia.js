export const GRAVIDADE_PADRAO = 9.80665;
const FATOR_POL2_100X_PARA_MM2 = 0.064516;

// Tabela 1 (HRC, HV, HBW) - pontos âncora ASTM E140 para aços não austeníticos
const TABELA_E140_HRC = [
  [20, 238, 226],
  [25, 266, 253],
  [30, 302, 286],
  [35, 345, 327],
  [40, 392, 371],
  [45, 446, 421],
  [50, 513, 481],
  [55, 595, 560],
  [60, 697, 654],
  [65, 832, null],
  [68, 940, null],
];

// Tabela 2 (HRB, HV, HBW) - pontos âncora ASTM E140 para aços não austeníticos
const TABELA_E140_HRB = [
  [55, 100, 100],
  [60, 107, 107],
  [65, 116, 116],
  [70, 125, 125],
  [75, 137, 137],
  [80, 150, 150],
  [85, 165, 165],
  [90, 185, 185],
  [95, 210, 210],
  [100, 240, 240],
];

const FAIXAS_E140 = {
  HV: [100, 940],
  HBW: [100, 654],
  HRC: [20, 68],
  HRB: [55, 100],
};

export const EXEMPLOS_VICKERS_PRESET = [
  {
    nome: "Aço temperado (HV10)",
    carga: "10",
    unidadeCarga: "kgf",
    d1: "185",
    d2: "188",
    unidadeDiagonal: "um",
  },
  {
    nome: "Alumina sinterizada (HV1)",
    carga: "1",
    unidadeCarga: "kgf",
    d1: "34.0",
    d2: "34.6",
    unidadeDiagonal: "um",
  },
  {
    nome: "Microdureza (500 gf)",
    carga: "500",
    unidadeCarga: "gf",
    d1: "92.5",
    d2: "94.0",
    unidadeDiagonal: "um",
  },
];

export const EXEMPLOS_BRINELL_PRESET = [
  {
    nome: "Aço carbono (10 mm / 3000 kgf)",
    carga: "3000",
    unidadeCarga: "kgf",
    diametroEsfera: "10",
    diametroImpressao: "3.60",
  },
  {
    nome: "Liga de alumínio (10 mm / 500 kgf)",
    carga: "500",
    unidadeCarga: "kgf",
    diametroEsfera: "10",
    diametroImpressao: "2.60",
  },
  {
    nome: "Latão/Bronze (5 mm / 250 kgf)",
    carga: "250",
    unidadeCarga: "kgf",
    diametroEsfera: "5",
    diametroImpressao: "1.75",
  },
];

export const EXEMPLOS_GRAO_PRESET = [
  {
    nome: "Planimétrico (2000 grãos/mm²)",
    modo: "planimetrico",
    densidadeGraos: "2000",
    unidadeDensidade: "graos/mm2",
    submodoIntercepto: "direto",
    interceptoMedio: "40",
    unidadeIntercepto: "um",
    comprimentoLinhaMm: "500",
    aumento: "200",
    numeroInterceptos: "80",
  },
  {
    nome: "Intercepto direto (40 µm)",
    modo: "intercepto",
    densidadeGraos: "2000",
    unidadeDensidade: "graos/mm2",
    submodoIntercepto: "direto",
    interceptoMedio: "40",
    unidadeIntercepto: "um",
    comprimentoLinhaMm: "500",
    aumento: "200",
    numeroInterceptos: "80",
  },
  {
    nome: "Micrografia (500 mm / 200× / 80 int.)",
    modo: "intercepto",
    densidadeGraos: "2000",
    unidadeDensidade: "graos/mm2",
    submodoIntercepto: "contagem",
    interceptoMedio: "31.25",
    unidadeIntercepto: "um",
    comprimentoLinhaMm: "500",
    aumento: "200",
    numeroInterceptos: "80",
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

function interpolarTabela(tabela, colX, colY, x) {
  const linhas = tabela.filter((r) => r[colX] !== null && r[colY] !== null);
  if (linhas.length === 0) return null;
  if (x <= linhas[0][colX]) return linhas[0][colY];
  const ultimo = linhas[linhas.length - 1];
  if (x >= ultimo[colX]) return ultimo[colY];

  for (let i = 0; i < linhas.length - 1; i++) {
    const x0 = linhas[i][colX];
    const x1 = linhas[i + 1][colX];
    if (x >= x0 && x <= x1) {
      const y0 = linhas[i][colY];
      const y1 = linhas[i + 1][colY];
      const t = (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return null;
}

function erroComAlertas(mensagem) {
  return {
    valido: false,
    erro: mensagem,
    alertas: [],
  };
}

/**
 * Converte dureza entre HRC, HRB, HV e HBW segundo tabelas âncora da ASTM E140
 * (aços não austeníticos) por interpolação linear por partes.
 */
export function converterDurezaASTM(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroComAlertas("Parâmetros de conversão ASTM E140 inválidos.");
  }

  const { escala, valor } = entrada;
  if (!Object.hasOwn(FAIXAS_E140, escala)) {
    return erroComAlertas('Escala inválida. Use "HV", "HBW", "HRC" ou "HRB".');
  }

  const val = parseNumeroEstrito(valor);
  if (!Number.isFinite(val)) {
    return erroComAlertas("Informe um valor numérico válido para a dureza.");
  }

  const [min, max] = FAIXAS_E140[escala];
  if (val < min || val > max) {
    return erroComAlertas(
      `Valor fora da faixa suportada pela ASTM E140 para ${escala} (${min} a ${max}).`
    );
  }

  let hv = null;
  let hbw = null;
  let hrc = null;
  let hrb = null;

  if (escala === "HRC") {
    hrc = val;
    hv = interpolarTabela(TABELA_E140_HRC, 0, 1, val);
    hbw = hv <= 697 ? interpolarTabela(TABELA_E140_HRC, 1, 2, hv) : null;
    hrb = hv >= 100 && hv <= 240 ? interpolarTabela(TABELA_E140_HRB, 1, 0, hv) : null;
  } else if (escala === "HRB") {
    hrb = val;
    hv = interpolarTabela(TABELA_E140_HRB, 0, 1, val);
    hbw = hv;
    hrc = hv >= 238 && hv <= 940 ? interpolarTabela(TABELA_E140_HRC, 1, 0, hv) : null;
  } else if (escala === "HV") {
    hv = val;
    if (hv < 238) {
      hbw = hv;
    } else if (hv <= 697) {
      hbw = interpolarTabela(TABELA_E140_HRC, 1, 2, hv);
    } else {
      hbw = null;
    }
    hrc = hv >= 238 && hv <= 940 ? interpolarTabela(TABELA_E140_HRC, 1, 0, hv) : null;
    hrb = hv >= 100 && hv <= 240 ? interpolarTabela(TABELA_E140_HRB, 1, 0, hv) : null;
  } else if (escala === "HBW") {
    hbw = val;
    hv = hbw < 226 ? hbw : interpolarTabela(TABELA_E140_HRC, 2, 1, hbw);
    hrc = hv >= 238 && hv <= 940 ? interpolarTabela(TABELA_E140_HRC, 1, 0, hv) : null;
    hrb = hv >= 100 && hv <= 240 ? interpolarTabela(TABELA_E140_HRB, 1, 0, hv) : null;
  }

  const utsEstimadaMPa = hbw !== null ? 3.45 * hbw : null;
  const alertas = [
    "Conversão empírica aproximada pela ASTM E140, válida apenas para aços não austeníticos (não utilizar como substituto de ensaio normatizado em outras ligas).",
  ];

  if ((hv >= 238 && hv <= 240) || (escala === "HBW" && hbw >= 226 && hbw <= 240)) {
    alertas.push(
      "Zona de transição HRB 100 / HRC 20 (226–240 HBW / 238–240 HV): nesta faixa limítrofe as escalas HRB e HRC apresentam sobreposição e menor precisão na ASTM E140."
    );
  }

  return {
    valido: true,
    erro: null,
    alertas,
    escalaOrigem: escala,
    valorOrigem: val,
    hv,
    hbw,
    hrc,
    hrb,
    utsEstimadaMPa,
  };
}

/**
 * Calcula dureza Vickers (ASTM E92 / E384), assimetria de diagonais, profundidade e espessura mínima.
 */
export function calcularVickers(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroComAlertas("Parâmetros do ensaio Vickers inválidos.");
  }

  const unidadeCarga = Object.hasOwn(entrada, "unidadeCarga") ? entrada.unidadeCarga : "kgf";
  const unidadeDiagonal = Object.hasOwn(entrada, "unidadeDiagonal")
    ? entrada.unidadeDiagonal
    : "um";

  if (unidadeCarga !== "kgf" && unidadeCarga !== "gf" && unidadeCarga !== "N") {
    return erroComAlertas('Unidade de carga inválida para Vickers. Use "kgf", "gf" ou "N".');
  }
  if (unidadeDiagonal !== "mm" && unidadeDiagonal !== "um") {
    return erroComAlertas('Unidade das diagonais inválida. Use "um" ou "mm".');
  }

  const cargaVal = parseNumeroEstrito(entrada.carga);
  if (!Number.isFinite(cargaVal) || cargaVal <= 0) {
    return erroComAlertas("Informe uma carga aplicada válida e maior que zero.");
  }

  const d1Val = parseNumeroEstrito(entrada.d1);
  if (!Number.isFinite(d1Val) || d1Val <= 0) {
    return erroComAlertas("Informe uma diagonal d₁ válida e maior que zero.");
  }

  const d2Val = parseNumeroEstrito(entrada.d2);
  if (!Number.isFinite(d2Val) || d2Val <= 0) {
    return erroComAlertas("Informe uma diagonal d₂ válida e maior que zero.");
  }

  let cargaKgf = 0;
  let cargaN = 0;
  if (unidadeCarga === "kgf") {
    cargaKgf = cargaVal;
    cargaN = cargaKgf * GRAVIDADE_PADRAO;
  } else if (unidadeCarga === "gf") {
    cargaKgf = cargaVal / 1000;
    cargaN = cargaKgf * GRAVIDADE_PADRAO;
  } else {
    cargaN = cargaVal;
    cargaKgf = cargaN / GRAVIDADE_PADRAO;
  }

  const fatorDiagMm = unidadeDiagonal === "um" ? 1e-3 : 1;
  const d1Mm = d1Val * fatorDiagMm;
  const d2Mm = d2Val * fatorDiagMm;
  const diagonalMediaMm = (d1Mm + d2Mm) / 2;
  const diagonalMediaUm = diagonalMediaMm * 1000;

  const anguloRad = (68 * Math.PI) / 180;
  const hv = (2 * Math.sin(anguloRad) * cargaKgf) / (diagonalMediaMm * diagonalMediaMm);
  const durezaMPa = hv * GRAVIDADE_PADRAO;
  const durezaGPa = durezaMPa / 1000;
  const assimetriaPct = (Math.abs(d1Mm - d2Mm) / diagonalMediaMm) * 100;
  const profundidadeMm = diagonalMediaMm / (2 * Math.SQRT2 * Math.tan(anguloRad));
  const profundidadeUm = profundidadeMm * 1000;
  const espessuraMinimaMm = 1.5 * diagonalMediaMm;

  const alertas = [];
  if (assimetriaPct > 5) {
    alertas.push(
      "Assimetria entre diagonais d₁ e d₂ acima de 5%: possível desalinhamento da superfície ou anisotropia local."
    );
  }

  const conversaoE140 =
    hv >= 100 && hv <= 940 ? converterDurezaASTM({ escala: "HV", valor: hv }) : null;

  return {
    valido: true,
    erro: null,
    alertas,
    cargaKgf,
    cargaN,
    d1Mm,
    d2Mm,
    diagonalMediaMm,
    diagonalMediaUm,
    assimetriaPct,
    hv,
    durezaMPa,
    durezaGPa,
    profundidadeMm,
    profundidadeUm,
    espessuraMinimaMm,
    conversaoE140,
  };
}

/**
 * Calcula dureza Brinell (ASTM E10), razão d/D, fator de carga K, profundidade e espessura mínima.
 */
export function calcularBrinell(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroComAlertas("Parâmetros do ensaio Brinell inválidos.");
  }

  const unidadeCarga = Object.hasOwn(entrada, "unidadeCarga") ? entrada.unidadeCarga : "kgf";
  if (unidadeCarga !== "kgf" && unidadeCarga !== "N") {
    return erroComAlertas('Unidade de carga inválida para Brinell. Use "kgf" ou "N".');
  }

  const cargaVal = parseNumeroEstrito(entrada.carga);
  if (!Number.isFinite(cargaVal) || cargaVal <= 0) {
    return erroComAlertas("Informe uma carga aplicada válida e maior que zero.");
  }

  const D = parseNumeroEstrito(entrada.diametroEsfera);
  if (!Number.isFinite(D) || D <= 0) {
    return erroComAlertas("Informe um diâmetro da esfera (D) válido e maior que zero.");
  }

  const d = parseNumeroEstrito(entrada.diametroImpressao);
  if (!Number.isFinite(d) || d <= 0) {
    return erroComAlertas("Informe um diâmetro da impressão (d) válido e maior que zero.");
  }
  if (d >= D) {
    return erroComAlertas(
      "O diâmetro da impressão (d) deve ser estritamente menor que o diâmetro da esfera (D)."
    );
  }

  const cargaKgf = unidadeCarga === "kgf" ? cargaVal : cargaVal / GRAVIDADE_PADRAO;
  const cargaN = unidadeCarga === "N" ? cargaVal : cargaKgf * GRAVIDADE_PADRAO;

  const h = D - Math.sqrt(D * D - d * d);
  const hbw = (2 * cargaKgf) / (Math.PI * D * h);
  const durezaMPa = hbw * GRAVIDADE_PADRAO;
  const durezaGPa = durezaMPa / 1000;
  const razaoImpressao = d / D;
  const fatorCargaK = cargaKgf / (D * D);
  const profundidadeMm = h / 2;
  const espessuraMinimaMm = 10 * profundidadeMm;

  const alertas = [];
  if (razaoImpressao < 0.24 || razaoImpressao > 0.60) {
    alertas.push(
      "Razão d/D fora da faixa recomendada pela ASTM E10 (0,24 a 0,60). Ajuste a carga para manter a validade geométrica."
    );
  }
  if (hbw > 650) {
    alertas.push(
      "Dureza acima de 650 HBW: próximo ao limite prático da esfera de carbeto de tungstênio (ASTM E10/E140); prefira Rockwell C ou Vickers."
    );
  }

  const conversaoE140 =
    hbw >= 100 && hbw <= 654 ? converterDurezaASTM({ escala: "HBW", valor: hbw }) : null;

  return {
    valido: true,
    erro: null,
    alertas,
    cargaKgf,
    cargaN,
    diametroEsferaMm: D,
    diametroImpressaoMm: d,
    razaoImpressao,
    fatorCargaK,
    hbw,
    durezaMPa,
    durezaGPa,
    profundidadeMm,
    espessuraMinimaMm,
    conversaoE140,
  };
}

/**
 * Calcula número de tamanho de grão ASTM G (ASTM E112) pelo método planimétrico ou por intercepto.
 */
export function calcularTamanhoGraoASTM(entrada) {
  if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
    return erroComAlertas("Parâmetros de tamanho de grão ASTM E112 inválidos.");
  }

  const modo = Object.hasOwn(entrada, "modo") ? entrada.modo : "planimetrico";
  if (modo !== "planimetrico" && modo !== "intercepto") {
    return erroComAlertas('Modo inválido. Use "planimetrico" ou "intercepto".');
  }

  let numeroASTM = NaN;
  let nAMm2 = NaN;
  let n100Pol2 = NaN;
  let interceptoMedioMm = null;
  let interceptoMedioUm = null;

  if (modo === "planimetrico") {
    const unidadeDensidade = Object.hasOwn(entrada, "unidadeDensidade")
      ? entrada.unidadeDensidade
      : "graos/mm2";
    if (unidadeDensidade !== "graos/mm2" && unidadeDensidade !== "graos/pol2_100x") {
      return erroComAlertas(
        'Unidade de densidade de grãos inválida. Use "graos/mm2" ou "graos/pol2_100x".'
      );
    }

    const densVal = parseNumeroEstrito(entrada.densidadeGraos);
    if (!Number.isFinite(densVal) || densVal <= 0) {
      return erroComAlertas("Informe uma densidade de grãos válida e maior que zero.");
    }

    if (unidadeDensidade === "graos/mm2") {
      nAMm2 = densVal;
      n100Pol2 = FATOR_POL2_100X_PARA_MM2 * nAMm2;
    } else {
      n100Pol2 = densVal;
      nAMm2 = n100Pol2 / FATOR_POL2_100X_PARA_MM2;
    }

    numeroASTM = 1 + Math.log2(n100Pol2);
  } else {
    const submodoIntercepto = Object.hasOwn(entrada, "submodoIntercepto")
      ? entrada.submodoIntercepto
      : "direto";
    if (submodoIntercepto !== "direto" && submodoIntercepto !== "contagem") {
      return erroComAlertas('Submodo de intercepto inválido. Use "direto" ou "contagem".');
    }

    if (submodoIntercepto === "direto") {
      const unidadeIntercepto = Object.hasOwn(entrada, "unidadeIntercepto")
        ? entrada.unidadeIntercepto
        : Object.hasOwn(entrada, "unidadeComprimento")
          ? entrada.unidadeComprimento
          : "um";
      if (unidadeIntercepto !== "mm" && unidadeIntercepto !== "um") {
        return erroComAlertas('Unidade de intercepto inválida. Use "um" ou "mm".');
      }

      const intVal = parseNumeroEstrito(entrada.interceptoMedio);
      if (!Number.isFinite(intVal) || intVal <= 0) {
        return erroComAlertas("Informe um comprimento médio de intercepto válido e maior que zero.");
      }

      interceptoMedioMm = unidadeIntercepto === "um" ? intVal / 1000 : intVal;
    } else {
      const L = parseNumeroEstrito(entrada.comprimentoLinhaMm);
      if (!Number.isFinite(L) || L <= 0) {
        return erroComAlertas("Informe um comprimento total de linha (L) válido e maior que zero.");
      }

      const M = parseNumeroEstrito(entrada.aumento);
      if (!Number.isFinite(M) || M <= 0) {
        return erroComAlertas("Informe um aumento (M) válido e maior que zero.");
      }

      const P = parseNumeroEstrito(entrada.numeroInterceptos);
      if (!Number.isFinite(P) || P <= 0) {
        return erroComAlertas("Informe um número de interceptos (P) válido e maior que zero.");
      }

      interceptoMedioMm = L / (M * P);
    }

    interceptoMedioUm = interceptoMedioMm * 1000;
    numeroASTM = -6.643856 * Math.log10(interceptoMedioMm) - 3.288;
    n100Pol2 = Math.pow(2, numeroASTM - 1);
    nAMm2 = n100Pol2 / FATOR_POL2_100X_PARA_MM2;
  }

  const areaMediaGraoMm2 = 1 / nAMm2;
  const areaMediaGraoUm2 = 1e6 / nAMm2;
  const diametroEquivalenteMm = 1 / Math.sqrt(nAMm2);
  const diametroEquivalenteUm = 1000 / Math.sqrt(nAMm2);

  const alertas = [];
  if (numeroASTM < 0 || numeroASTM > 14) {
    alertas.push(
      "Número de grão ASTM G fora da faixa usual (0 a 14). Confira unidade de entrada e aumento utilizado."
    );
  }

  return {
    valido: true,
    erro: null,
    alertas,
    modo,
    numeroASTM,
    nAMm2,
    n100Pol2,
    areaMediaGraoMm2,
    areaMediaGraoUm2,
    diametroEquivalenteMm,
    diametroEquivalenteUm,
    interceptoMedioMm,
    interceptoMedioUm,
  };
}
