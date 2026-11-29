import { describe, expect, test } from "vitest";
import { calcularBragg, calcularScherrer } from "../utils/calculoDrx";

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

describe("Caso 1: Lei de Bragg direta (Si (111) em Cu Ka1, 2theta = 28.443)", () => {
  test("n = 1 e n = 2", () => {
    const n1 = calcularBragg({
      modo: "direto",
      doisTheta: 28.443,
      ordemN: 1,
      fonteRadiacao: "cu_ka1",
    });
    expect(n1.valido).toBe(true);
    expect(n1.erro).toBeNull();
    expect(n1.alertas).toEqual([]);

    expectRelativo(n1.thetaGraus, 14.2215);
    expectRelativo(n1.espacamentoDA, 3.135488);
    expectRelativo(n1.espacamentoDNm, 0.3135488);
    expectRelativo(n1.espacamentoDPm, 313.5488);
    expectRelativo(n1.vetorEspalhamentoAInv, 2.003894);
    expectRelativo(n1.vetorEspalhamentoNmInv, 20.03894);
    expectRelativo(n1.equivalentesRadiacao.cu_ka1, 28.443);
    expectRelativo(n1.equivalentesRadiacao.co_ka1, 33.1509);
    expectRelativo(n1.equivalentesRadiacao.mo_ka1, 12.98906);

    const n2 = calcularBragg({
      modo: "direto",
      doisTheta: 28.443,
      ordemN: 2,
      fonteRadiacao: "cu_ka1",
    });
    expect(n2.valido).toBe(true);
    expectRelativo(n2.espacamentoDA, 6.270977);
    expectRelativo(n2.vetorEspalhamentoAInv, 2.003894);
    expectRelativo(n2.equivalentesRadiacao.cu_ka1, 28.443);
    expectRelativo(n2.equivalentesRadiacao.co_ka1, 33.1509);
    expectRelativo(n2.equivalentesRadiacao.mo_ka1, 12.98906);
  });
});

describe("Caso 2: Bragg inverso (d -> 2theta), invariancia e limite impossivel", () => {
  test("d = 2.085 A em Co Ka1 (n = 1)", () => {
    const res = calcularBragg({
      modo: "inverso",
      espacamentoD: 2.085,
      unidadeD: "A",
      ordemN: 1,
      fonteRadiacao: "co_ka1",
    });
    expect(res.valido).toBe(true);
    expect(res.alertas).toEqual([]);

    expectRelativo(res.doisThetaGraus, 50.80944);
    expectRelativo(res.thetaGraus, 25.40472);
    expectRelativo(res.vetorEspalhamentoAInv, 3.013518);
    expectRelativo(res.equivalentesRadiacao.co_ka1, 50.80944);
    expectRelativo(res.equivalentesRadiacao.cu_ka1, 43.3631);
    expectRelativo(res.equivalentesRadiacao.mo_ka1, 19.58677);
  });

  test("invariancia entre A, nm e pm (0.80 A vs 0.080 nm vs 80 pm em Cu Ka1)", () => {
    const emA = calcularBragg({
      modo: "inverso",
      espacamentoD: 0.8,
      unidadeD: "A",
      ordemN: 1,
      fonteRadiacao: "cu_ka1",
    });
    const emNm = calcularBragg({
      modo: "inverso",
      espacamentoD: 0.08,
      unidadeD: "nm",
      ordemN: 1,
      fonteRadiacao: "cu_ka1",
    });
    const emPm = calcularBragg({
      modo: "inverso",
      espacamentoD: 80,
      unidadeD: "pm",
      ordemN: 1,
      fonteRadiacao: "cu_ka1",
    });

    for (const r of [emA, emNm, emPm]) {
      expect(r.valido).toBe(true);
      expectRelativo(r.doisThetaGraus, 148.6772);
      expectRelativo(r.equivalentesRadiacao.cu_ka1, 148.6772);
      expect(r.equivalentesRadiacao.co_ka1).toBeNull();
      expectRelativo(r.equivalentesRadiacao.mo_ka1, 52.63074);
    }

    expect(emNm.doisThetaGraus).toBeCloseTo(emA.doisThetaGraus, 10);
    expect(emPm.doisThetaGraus).toBeCloseTo(emA.doisThetaGraus, 10);
  });

  test("rejeita condicao de Bragg fisicamente impossivel (d = 0.70 A em Cu Ka1, n = 1)", () => {
    const res = calcularBragg({
      modo: "inverso",
      espacamentoD: 0.7,
      unidadeD: "A",
      ordemN: 1,
      fonteRadiacao: "cu_ka1",
    });
    expect(res.valido).toBe(false);
    expect(res.erro).toBeTruthy();
  });
});

describe("Caso 3: Equacao de Scherrer (ZnO (101) em Cu Ka)", () => {
  test("sem correcao instrumental (fwhmInst = 0 ou '') emite alerta", () => {
    const comZero = calcularScherrer({
      fonteRadiacao: "cu_ka",
      doisTheta: 36.25,
      fwhmObs: 0.45,
      fwhmInst: 0,
      unidadeFwhm: "graus",
      modeloCorrecao: "gaussiana",
      fatorFormaK: 0.9,
    });
    const comVazio = calcularScherrer({
      fonteRadiacao: "cu_ka",
      doisTheta: 36.25,
      fwhmObs: 0.45,
      fwhmInst: "",
      unidadeFwhm: "graus",
      modeloCorrecao: "gaussiana",
      fatorFormaK: 0.9,
    });

    for (const r of [comZero, comVazio]) {
      expect(r.valido).toBe(true);
      expect(r.alertas).toHaveLength(1);
      expectRelativo(r.espacamentoDA, 2.478116);
      expectRelativo(r.espacamentoDNm, 0.2478116);
      expectRelativo(r.tamanhoNm, 18.59065);
      expectRelativo(r.tamanhoA, 185.9065);
    }
  });

  test("correcao Gaussiana (graus e rad) e correcao Lorentziana", () => {
    const gaussGraus = calcularScherrer({
      fonteRadiacao: "cu_ka",
      doisTheta: 36.25,
      fwhmObs: 0.45,
      fwhmInst: 0.12,
      unidadeFwhm: "graus",
      modeloCorrecao: "gaussiana",
      fatorFormaK: 0.9,
    });
    expect(gaussGraus.valido).toBe(true);
    expect(gaussGraus.alertas).toEqual([]);
    expectRelativo(gaussGraus.fwhmEfetivaGraus, 0.433705);
    expectRelativo(gaussGraus.tamanhoNm, 19.28913);

    const gaussRad = calcularScherrer({
      fonteRadiacao: "cu_ka",
      doisTheta: 36.25,
      fwhmObs: 0.0078539816,
      fwhmInst: 0.0020943951,
      unidadeFwhm: "rad",
      modeloCorrecao: "gaussiana",
      fatorFormaK: 0.9,
    });
    expect(gaussRad.valido).toBe(true);
    expect(gaussRad.tamanhoNm).toBeCloseTo(gaussGraus.tamanhoNm, 6);

    const lorentz = calcularScherrer({
      fonteRadiacao: "cu_ka",
      doisTheta: 36.25,
      fwhmObs: 0.45,
      fwhmInst: 0.12,
      unidadeFwhm: "graus",
      modeloCorrecao: "lorentziana",
      fatorFormaK: 0.9,
    });
    expect(lorentz.valido).toBe(true);
    expect(lorentz.alertas).toEqual([]);
    expectRelativo(lorentz.fwhmEfetivaGraus, 0.33);
    expectRelativo(lorentz.tamanhoNm, 25.35089);
  });
});

describe("Caso 4: Radiacao manual, alertas fisicos, virgula pt-BR e matriz de erros", () => {
  test("radiacao manual em nm vs A, alerta > 100 nm e alerta K fora da faixa", () => {
    const nmPtBr = calcularScherrer({
      fonteRadiacao: "manual",
      lambdaManual: "0,1540598",
      unidadeLambda: "nm",
      doisTheta: "28,443",
      fwhmObs: "0,06",
      fwhmInst: "0,02",
      unidadeFwhm: "graus",
      modeloCorrecao: "gaussiana",
      fatorFormaK: "0,9",
    });
    expect(nmPtBr.valido).toBe(true);
    expectRelativo(nmPtBr.tamanhoNm, 144.8764);
    expect(nmPtBr.alertas).toHaveLength(1);

    const emA = calcularScherrer({
      fonteRadiacao: "manual",
      lambdaManual: "1.540598",
      unidadeLambda: "A",
      doisTheta: "28.443",
      fwhmObs: "0.06",
      fwhmInst: "0.02",
      unidadeFwhm: "graus",
      modeloCorrecao: "gaussiana",
      fatorFormaK: "0.9",
    });
    expect(emA.valido).toBe(true);
    expect(emA.tamanhoNm).toBeCloseTo(nmPtBr.tamanhoNm, 10);

    const kBaixo = calcularScherrer({
      fonteRadiacao: "manual",
      lambdaManual: "0,1540598",
      unidadeLambda: "nm",
      doisTheta: "28,443",
      fwhmObs: "0,06",
      fwhmInst: "0,02",
      unidadeFwhm: "graus",
      modeloCorrecao: "gaussiana",
      fatorFormaK: "0,55",
    });
    expect(kBaixo.valido).toBe(true);
    expectRelativo(kBaixo.tamanhoNm, 88.53558);
    expect(kBaixo.alertas).toHaveLength(1);
  });

  test("matriz completa de erros e entradas invalidas", () => {
    const braggInvalidos = [
      null,
      undefined,
      [],
      true,
      "texto",
      { modo: "invalido", doisTheta: 30 },
      { modo: "direto", doisTheta: "" },
      { modo: "direto", doisTheta: null },
      { modo: "direto", doisTheta: NaN },
      { modo: "direto", doisTheta: Infinity },
      { modo: "direto", doisTheta: true },
      { modo: "direto", doisTheta: {} },
      { modo: "direto", doisTheta: 0 },
      { modo: "direto", doisTheta: -10 },
      { modo: "direto", doisTheta: 180 },
      { modo: "direto", doisTheta: 185 },
      { modo: "direto", doisTheta: 30, ordemN: 0 },
      { modo: "direto", doisTheta: 30, ordemN: -1 },
      { modo: "direto", doisTheta: 30, ordemN: 1.5 },
      { modo: "inverso", espacamentoD: 0 },
      { modo: "inverso", espacamentoD: -2 },
      { modo: "inverso", espacamentoD: "" },
      { modo: "inverso", espacamentoD: 2, unidadeD: "cm" },
      { modo: "direto", doisTheta: 30, fonteRadiacao: "manual", lambdaManual: "" },
      { modo: "direto", doisTheta: 30, fonteRadiacao: "manual", lambdaManual: 0 },
      { modo: "direto", doisTheta: 30, fonteRadiacao: "manual", lambdaManual: -1 },
      { modo: "direto", doisTheta: 30, fonteRadiacao: "fe_ka1" },
      { modo: "direto", doisTheta: 30, fonteRadiacao: "manual", lambdaManual: 1.54, unidadeLambda: "pm" },
    ];
    for (const c of braggInvalidos) {
      const res = calcularBragg(c);
      expect(res.valido).toBe(false);
      expect(res.erro).toBeTruthy();
      expect(res.alertas).toEqual([]);
    }

    const scherrerInvalidos = [
      null,
      undefined,
      [],
      true,
      { doisTheta: 0, fwhmObs: 0.4 },
      { doisTheta: 180, fwhmObs: 0.4 },
      { doisTheta: 30, fwhmObs: "" },
      { doisTheta: 30, fwhmObs: 0 },
      { doisTheta: 30, fwhmObs: -0.2 },
      { doisTheta: 30, fwhmObs: 0.4, fwhmInst: -0.05 },
      { doisTheta: 30, fwhmObs: 0.4, fwhmInst: 0.4 },
      { doisTheta: 30, fwhmObs: 0.4, fwhmInst: 0.5 },
      { doisTheta: 30, fwhmObs: 0.4, fatorFormaK: 0 },
      { doisTheta: 30, fwhmObs: 0.4, fatorFormaK: -0.9 },
      { doisTheta: 30, fwhmObs: 0.4, unidadeFwhm: "mrad" },
      { doisTheta: 30, fwhmObs: 0.4, modeloCorrecao: "voigt" },
      { doisTheta: 30, fwhmObs: 0.4, fonteRadiacao: "manual", lambdaManual: "" },
    ];
    for (const c of scherrerInvalidos) {
      const res = calcularScherrer(c);
      expect(res.valido).toBe(false);
      expect(res.erro).toBeTruthy();
      expect(res.alertas).toEqual([]);
    }
  });
});
