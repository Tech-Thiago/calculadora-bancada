import { describe, expect, test } from "vitest";
import {
  calcularBrinell,
  calcularTamanhoGraoASTM,
  calcularVickers,
  converterDurezaASTM,
} from "../utils/calculoDurezaMetalografia";

function expectRelativo(recebido, esperado, tol = 1e-4) {
  expect(recebido).toBeTypeOf("number");
  expect(Number.isFinite(recebido)).toBe(true);
  if (esperado === 0) {
    expect(Math.abs(recebido)).toBeLessThanOrEqual(tol);
  } else {
    const erroRel = Math.abs(recebido - esperado) / Math.abs(esperado);
    expect(erroRel).toBeLessThanOrEqual(tol);
  }
}

describe("Caso 1: Dureza Vickers (calcularVickers)", () => {
  test("HV10 (10 kgf, d1 = 221.0 um, d2 = 225.0 um) e conversao E140", () => {
    const res = calcularVickers({
      carga: 10,
      unidadeCarga: "kgf",
      d1: 221.0,
      d2: 225.0,
      unidadeDiagonal: "um",
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toEqual([]);

    expectRelativo(res.diagonalMediaMm, 0.223);
    expectRelativo(res.assimetriaPct, 1.793722);
    expectRelativo(res.hv, 372.8946);
    expectRelativo(res.durezaMPa, 3656.847);
    expectRelativo(res.durezaGPa, 3.656847);
    expectRelativo(res.profundidadeMm, 0.0318544);
    expectRelativo(res.espessuraMinimaMm, 0.3345);

    expect(res.conversaoE140).not.toBeNull();
    expectRelativo(res.conversaoE140.hrc, 37.96751);
    expectRelativo(res.conversaoE140.hbw, 353.1141);
    expect(res.conversaoE140.hrb).toBeNull();
    expectRelativo(res.conversaoE140.utsEstimadaMPa, 1218.244);
  });

  test("invariancia de unidades: kgf vs N vs gf e um vs mm", () => {
    const baseKgfUm = calcularVickers({
      carga: 10,
      unidadeCarga: "kgf",
      d1: 221,
      d2: 225,
      unidadeDiagonal: "um",
    });
    const emN = calcularVickers({
      carga: 98.0665,
      unidadeCarga: "N",
      d1: 221,
      d2: 225,
      unidadeDiagonal: "um",
    });
    const emGfMm = calcularVickers({
      carga: 10000,
      unidadeCarga: "gf",
      d1: 0.221,
      d2: 0.225,
      unidadeDiagonal: "mm",
    });

    for (const r of [emN, emGfMm]) {
      expect(r.valido).toBe(true);
      expect(r.hv).toBeCloseTo(baseKgfUm.hv, 8);
      expect(r.durezaMPa).toBeCloseTo(baseKgfUm.durezaMPa, 6);
      expect(r.profundidadeMm).toBeCloseTo(baseKgfUm.profundidadeMm, 10);
      expect(r.espessuraMinimaMm).toBeCloseTo(baseKgfUm.espessuraMinimaMm, 10);
    }
  });

  test("alerta de assimetria > 5% e conversaoE140 === null fora de 100..940 HV", () => {
    const assimetrico = calcularVickers({
      carga: 10,
      unidadeCarga: "kgf",
      d1: 200,
      d2: 220,
      unidadeDiagonal: "um",
    });
    expect(assimetrico.valido).toBe(true);
    expect(assimetrico.assimetriaPct).toBeGreaterThan(5);
    expect(assimetrico.alertas).toHaveLength(1);

    const hvBaixo = calcularVickers({
      carga: 1,
      unidadeCarga: "kgf",
      d1: 200,
      d2: 200,
      unidadeDiagonal: "um", // HV ~ 46.36 < 100
    });
    expect(hvBaixo.valido).toBe(true);
    expect(hvBaixo.hv).toBeLessThan(100);
    expect(hvBaixo.conversaoE140).toBeNull();

    const hvAlto = calcularVickers({
      carga: 1,
      unidadeCarga: "kgf",
      d1: 30,
      d2: 30,
      unidadeDiagonal: "um", // HV ~ 2060 > 940
    });
    expect(hvAlto.valido).toBe(true);
    expect(hvAlto.hv).toBeGreaterThan(940);
    expect(hvAlto.conversaoE140).toBeNull();
  });
});

describe("Caso 2: Dureza Brinell (calcularBrinell)", () => {
  test("3000 kgf, D = 10.0 mm, d = 3.20 mm e conversao E140", () => {
    const res = calcularBrinell({
      carga: 3000,
      unidadeCarga: "kgf",
      diametroEsfera: 10.0,
      diametroImpressao: 3.2,
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toEqual([]);

    expectRelativo(res.razaoImpressao, 0.32);
    expect(res.fatorCargaK).toBe(30);
    expectRelativo(res.hbw, 363.2123);
    expectRelativo(res.durezaMPa, 3561.896);
    expectRelativo(res.profundidadeMm, 0.2629123);
    expectRelativo(res.espessuraMinimaMm, 2.629123);

    expect(res.conversaoE140).not.toBeNull();
    expectRelativo(res.conversaoE140.hv, 383.6813);
    expectRelativo(res.conversaoE140.hrc, 39.11503);
    expect(res.conversaoE140.hrb).toBeNull();
    expectRelativo(res.conversaoE140.utsEstimadaMPa, 1253.082);
  });

  test("equivalencia 3000 kgf vs 29419.95 N e alertas de razao d/D e HBW > 650", () => {
    const emKgf = calcularBrinell({
      carga: 3000,
      unidadeCarga: "kgf",
      diametroEsfera: 10,
      diametroImpressao: 3.2,
    });
    const emN = calcularBrinell({
      carga: 29419.95,
      unidadeCarga: "N",
      diametroEsfera: 10,
      diametroImpressao: 3.2,
    });
    expect(emN.valido).toBe(true);
    expect(emN.hbw).toBeCloseTo(emKgf.hbw, 8);
    expect(emN.durezaMPa).toBeCloseTo(emKgf.durezaMPa, 6);

    const razaoBaixa = calcularBrinell({
      carga: 500,
      unidadeCarga: "kgf",
      diametroEsfera: 10,
      diametroImpressao: 2.0, // d/D = 0.20 < 0.24
    });
    expect(razaoBaixa.valido).toBe(true);
    expect(razaoBaixa.alertas).toHaveLength(1);

    const razaoAlta = calcularBrinell({
      carga: 3000,
      unidadeCarga: "kgf",
      diametroEsfera: 10,
      diametroImpressao: 6.5, // d/D = 0.65 > 0.60
    });
    expect(razaoAlta.valido).toBe(true);
    expect(razaoAlta.alertas).toHaveLength(1);

    const hbwAlto = calcularBrinell({
      carga: 3000,
      unidadeCarga: "kgf",
      diametroEsfera: 10,
      diametroImpressao: 2.35, // d/D = 0.235 (< 0.24) e HBW ~ 682 (> 650)
    });
    expect(hbwAlto.valido).toBe(true);
    expect(hbwAlto.hbw).toBeGreaterThan(650);
    expect(hbwAlto.alertas).toHaveLength(2);
  });
});

describe("Caso 3: Conversor ASTM E140 (converterDurezaASTM)", () => {
  test("ancoras exatas e interpolacoes especificadas", () => {
    const hrc40 = converterDurezaASTM({ escala: "HRC", valor: 40 });
    expect(hrc40.valido).toBe(true);
    expect(hrc40.hv).toBe(392);
    expect(hrc40.hbw).toBe(371);
    expect(hrc40.alertas.length).toBeGreaterThanOrEqual(1);

    const hrb80 = converterDurezaASTM({ escala: "HRB", valor: 80 });
    expect(hrb80.valido).toBe(true);
    expect(hrb80.hv).toBe(150);
    expect(hrb80.hbw).toBe(150);
    expect(hrb80.alertas.length).toBeGreaterThanOrEqual(1);

    const hrc625 = converterDurezaASTM({ escala: "HRC", valor: 62.5 });
    expect(hrc625.valido).toBe(true);
    expectRelativo(hrc625.hv, 764.5);
    expect(hrc625.hbw).toBeNull();
    expect(hrc625.hrb).toBeNull();
    expect(hrc625.utsEstimadaMPa).toBeNull();
    expect(hrc625.alertas).toHaveLength(1);

    const hrb825 = converterDurezaASTM({ escala: "HRB", valor: 82.5 });
    expect(hrb825.valido).toBe(true);
    expectRelativo(hrb825.hv, 157.5);
    expectRelativo(hrb825.hbw, 157.5);
    expect(hrb825.hrc).toBeNull();
    expectRelativo(hrb825.utsEstimadaMPa, 543.375);
    expect(hrb825.alertas).toHaveLength(1);
  });

  test("zona de transicao HV = 239 e ancora HBW = 226 disparam 2 alertas", () => {
    const hv239 = converterDurezaASTM({ escala: "HV", valor: 239 });
    expect(hv239.valido).toBe(true);
    expectRelativo(hv239.hrc, 20.17857);
    expectRelativo(hv239.hbw, 226.9643);
    expectRelativo(hv239.hrb, 99.83333);
    expectRelativo(hv239.utsEstimadaMPa, 783.0268);
    expect(hv239.alertas).toHaveLength(2);

    const hbw226 = converterDurezaASTM({ escala: "HBW", valor: 226 });
    expect(hbw226.valido).toBe(true);
    expectRelativo(hbw226.hv, 238);
    expect(hbw226.hrc).toBeCloseTo(20, 10);
    expectRelativo(hbw226.hrb, 99.66667);
    expectRelativo(hbw226.utsEstimadaMPa, 779.7);
    expect(hbw226.alertas).toHaveLength(2);
  });
});

describe("Caso 4: Tamanho de Grao ASTM E112 e Matriz de Erros/Borda", () => {
  test("Planimetrico (1000 graos/mm2) e equivalencia com 64.516 graos/pol2_100x", () => {
    const emMm2 = calcularTamanhoGraoASTM({
      modo: "planimetrico",
      densidadeGraos: 1000,
      unidadeDensidade: "graos/mm2",
    });
    expect(emMm2.valido).toBe(true);
    expect(emMm2.alertas).toEqual([]);
    expectRelativo(emMm2.n100Pol2, 64.516);
    expectRelativo(emMm2.numeroASTM, 7.011585);
    expectRelativo(emMm2.areaMediaGraoMm2, 0.001);
    expectRelativo(emMm2.diametroEquivalenteUm, 31.62278);

    const emPol2 = calcularTamanhoGraoASTM({
      modo: "planimetrico",
      densidadeGraos: 64.516,
      unidadeDensidade: "graos/pol2_100x",
    });
    expect(emPol2.valido).toBe(true);
    expect(emPol2.numeroASTM).toBeCloseTo(emMm2.numeroASTM, 10);
    expect(emPol2.nAMm2).toBeCloseTo(emMm2.nAMm2, 8);
  });

  test("Intercepto por contagem (L = 200 mm, M = 200, P = 50) e equivalencia com 20 um / 0.02 mm", () => {
    const contagem = calcularTamanhoGraoASTM({
      modo: "intercepto",
      submodoIntercepto: "contagem",
      comprimentoLinhaMm: 200,
      aumento: 200,
      numeroInterceptos: 50,
    });
    expect(contagem.valido).toBe(true);
    expect(contagem.alertas).toEqual([]);
    expectRelativo(contagem.interceptoMedioMm, 0.02);
    expectRelativo(contagem.interceptoMedioUm, 20);
    expectRelativo(contagem.numeroASTM, 7.999712);
    expectRelativo(contagem.n100Pol2, 127.9745);
    expectRelativo(contagem.nAMm2, 1983.608);

    const diretoUm = calcularTamanhoGraoASTM({
      modo: "intercepto",
      submodoIntercepto: "direto",
      interceptoMedio: 20,
      unidadeIntercepto: "um",
    });
    const diretoMm = calcularTamanhoGraoASTM({
      modo: "intercepto",
      submodoIntercepto: "direto",
      interceptoMedio: 0.02,
      unidadeIntercepto: "mm",
    });

    for (const r of [diretoUm, diretoMm]) {
      expect(r.valido).toBe(true);
      expect(r.numeroASTM).toBeCloseTo(contagem.numeroASTM, 10);
      expect(r.n100Pol2).toBeCloseTo(contagem.n100Pol2, 8);
      expect(r.nAMm2).toBeCloseTo(contagem.nAMm2, 6);
    }
  });

  test("Alerta quando G < 0 ou G > 14 e suporte a virgula pt-BR", () => {
    const gNeg = calcularTamanhoGraoASTM({
      modo: "planimetrico",
      densidadeGraos: 1,
      unidadeDensidade: "graos/mm2",
    });
    expect(gNeg.valido).toBe(true);
    expect(gNeg.numeroASTM).toBeLessThan(0);
    expect(gNeg.alertas).toHaveLength(1);

    const gAlto = calcularTamanhoGraoASTM({
      modo: "intercepto",
      submodoIntercepto: "direto",
      interceptoMedio: "1,5",
      unidadeIntercepto: "um",
    });
    expect(gAlto.valido).toBe(true);
    expect(gAlto.numeroASTM).toBeGreaterThan(14);
    expect(gAlto.alertas).toHaveLength(1);

    const vickersPtBr = calcularVickers({
      carga: "10,0",
      unidadeCarga: "kgf",
      d1: "221,0",
      d2: "225,0",
      unidadeDiagonal: "um",
    });
    expect(vickersPtBr.valido).toBe(true);
    expectRelativo(vickersPtBr.hv, 372.8946);
  });

  test("Matriz completa de erros e entradas invalidas", () => {
    const invalidosVickers = [
      null,
      [],
      true,
      "texto",
      { carga: "", d1: 100, d2: 100 },
      { carga: null, d1: 100, d2: 100 },
      { carga: NaN, d1: 100, d2: 100 },
      { carga: Infinity, d1: 100, d2: 100 },
      { carga: true, d1: 100, d2: 100 },
      { carga: {}, d1: 100, d2: 100 },
      { carga: 0, d1: 100, d2: 100 },
      { carga: -5, d1: 100, d2: 100 },
      { carga: 10, d1: 0, d2: 100 },
      { carga: 10, d1: -10, d2: 100 },
      { carga: 10, d1: 100, d2: 0 },
      { carga: 10, d1: 100, d2: -10 },
      { carga: 10, unidadeCarga: "kN", d1: 100, d2: 100 },
      { carga: 10, d1: 100, d2: 100, unidadeDiagonal: "cm" },
    ];
    for (const c of invalidosVickers) {
      expect(calcularVickers(c).valido).toBe(false);
    }

    const invalidosBrinell = [
      null,
      [],
      { carga: "", diametroEsfera: 10, diametroImpressao: 3 },
      { carga: 0, diametroEsfera: 10, diametroImpressao: 3 },
      { carga: 3000, diametroEsfera: 0, diametroImpressao: 3 },
      { carga: 3000, diametroEsfera: -10, diametroImpressao: 3 },
      { carga: 3000, diametroEsfera: 10, diametroImpressao: 0 },
      { carga: 3000, diametroEsfera: 10, diametroImpressao: -1 },
      { carga: 3000, diametroEsfera: 10, diametroImpressao: 10 },
      { carga: 3000, diametroEsfera: 10, diametroImpressao: 11 },
      { carga: 3000, unidadeCarga: "gf", diametroEsfera: 10, diametroImpressao: 3 },
    ];
    for (const c of invalidosBrinell) {
      expect(calcularBrinell(c).valido).toBe(false);
    }

    const invalidosE140 = [
      null,
      [],
      { escala: "HRC", valor: "" },
      { escala: "HRC", valor: null },
      { escala: "HRC", valor: NaN },
      { escala: "HRC", valor: Infinity },
      { escala: "HRC", valor: 19.9 },
      { escala: "HRC", valor: 68.1 },
      { escala: "HRB", valor: 54.9 },
      { escala: "HRB", valor: 100.1 },
      { escala: "HV", valor: 99.9 },
      { escala: "HV", valor: 940.1 },
      { escala: "HBW", valor: 99.9 },
      { escala: "HBW", valor: 654.1 },
      { escala: "HRA", valor: 60 },
    ];
    for (const c of invalidosE140) {
      expect(converterDurezaASTM(c).valido).toBe(false);
    }

    const invalidosGrao = [
      null,
      [],
      { modo: "invalido" },
      { modo: "planimetrico", densidadeGraos: 0 },
      { modo: "planimetrico", densidadeGraos: -5 },
      { modo: "planimetrico", densidadeGraos: "" },
      { modo: "planimetrico", densidadeGraos: 100, unidadeDensidade: "m2" },
      { modo: "intercepto", submodoIntercepto: "direto", interceptoMedio: 0 },
      { modo: "intercepto", submodoIntercepto: "direto", interceptoMedio: -1 },
      { modo: "intercepto", submodoIntercepto: "direto", interceptoMedio: 20, unidadeIntercepto: "cm" },
      { modo: "intercepto", submodoIntercepto: "contagem", comprimentoLinhaMm: 0, aumento: 200, numeroInterceptos: 50 },
      { modo: "intercepto", submodoIntercepto: "contagem", comprimentoLinhaMm: 200, aumento: 0, numeroInterceptos: 50 },
      { modo: "intercepto", submodoIntercepto: "contagem", comprimentoLinhaMm: 200, aumento: 200, numeroInterceptos: 0 },
    ];
    for (const c of invalidosGrao) {
      expect(calcularTamanhoGraoASTM(c).valido).toBe(false);
    }
  });
});
