import { describe, expect, test } from "vitest";
import {
  calcularArquimedes,
  calcularDensidadeAgua,
} from "../utils/calculoArquimedes";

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

describe("calcularDensidadeAgua (Kell 1975)", () => {
  test.each([
    { temp: 0, unidade: "C", kgM3: 999.83952, gCm3: 0.9998395 },
    { temp: 273.15, unidade: "K", kgM3: 999.83952, gCm3: 0.9998395 },
    { temp: 20, unidade: "C", kgM3: 998.204132, gCm3: 0.9982041 },
    { temp: 293.15, unidade: "K", kgM3: 998.204132, gCm3: 0.9982041 },
    { temp: 25, unidade: "C", kgM3: 997.044895, gCm3: 0.9970449 },
    { temp: 298.15, unidade: "K", kgM3: 997.044895, gCm3: 0.9970449 },
    { temp: 100, unidade: "C", kgM3: 958.363657, gCm3: 0.9583637 },
    { temp: 373.15, unidade: "K", kgM3: 958.363657, gCm3: 0.9583637 },
  ])(
    "calcula corretamente para $temp $unidade",
    ({ temp, unidade, kgM3, gCm3 }) => {
      const res = calcularDensidadeAgua(temp, unidade);
      expect(res.valido).toBe(true);
      expect(res.erro).toBeNull();
      expect(res.modelo).toBe("Kell (1975)");
      expect(res.densidadeKgM3).toBeCloseTo(kgM3, 5);
      expect(res.densidadeGCm3).toBeCloseTo(gCm3, 6);
    }
  );

  test("equivalencia termica entre 25 C e 298.15 K", () => {
    const resC = calcularDensidadeAgua(25, "C");
    const resK = calcularDensidadeAgua(298.15, "K");
    expect(resC.valido).toBe(true);
    expect(resK.valido).toBe(true);
    expect(resC.temperaturaC).toBeCloseTo(resK.temperaturaC, 10);
    expect(resC.temperaturaK).toBeCloseTo(resK.temperaturaK, 10);
    expect(resC.densidadeKgM3).toBeCloseTo(resK.densidadeKgM3, 10);
    expect(resC.densidadeGCm3).toBeCloseTo(resK.densidadeGCm3, 12);
  });

  test("rejeita temperaturas fora da faixa (0..100 C) e entradas invalidas", () => {
    const casosInvalidos = [
      [-0.01, "C"],
      [100.01, "C"],
      [273.14, "K"],
      [373.16, "K"],
      [NaN, "C"],
      [Infinity, "C"],
      [-Infinity, "C"],
      ["", "C"],
      ["   ", "C"],
      [null, "C"],
      [undefined, "C"],
      ["abc", "C"],
      [25, "F"],
      [25, ""],
      [25, null],
    ];

    for (const [temp, unidade] of casosInvalidos) {
      const res = calcularDensidadeAgua(temp, unidade);
      expect(res.valido).toBe(false);
      expect(res.erro).toBeTruthy();
    }
  });
});

describe("calcularArquimedes (ASTM C20 / C373)", () => {
  test("Caso 1: Alumina sinterizada porosa em agua a 23 C (rho_th = 3.987 g/cm3)", () => {
    const res = calcularArquimedes({
      massaSeca: 25.42,
      massaUmida: 26.85,
      massaImersa: 18.92,
      unidadeMassa: "g",
      modoLiquido: "agua",
      temperaturaAgua: 23,
      unidadeTemperatura: "C",
      densidadeTeorica: 3.987,
      unidadeDensidade: "g/cm3",
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toEqual([]);
    expect(res.densidadeTeoricaInformada).toBe(true);

    expectRelativo(res.densidadeLiquidoKgM3, 997.5385);
    expectRelativo(res.volumeExteriorCm3, 7.949568);
    expectRelativo(res.volumePorosAbertosCm3, 1.433529);
    expectRelativo(res.volumeImpermeavelCm3, 6.516039);
    expectRelativo(res.densidadeAparenteGCm3, 3.197658);
    expectRelativo(res.densidadeAparenteKgM3, 3197.658);
    expectRelativo(res.densidadeSolidoAparenteGCm3, 3.901143);
    expectRelativo(res.densidadeSolidoAparenteKgM3, 3901.143);
    expectRelativo(res.densidadeRelativaAparente, 3.910769);
    expectRelativo(res.porosidadeAparentePct, 18.03279);
    expectRelativo(res.absorcaoLiquidoPct, 5.625492);
    expectRelativo(res.densificacaoPct, 80.20211);
    expectRelativo(res.porosidadeTotalPct, 19.79789);
    expectRelativo(res.porosidadeFechadaPct, 1.765104);

    // Conservacao de volume: V = V_imp + V_op
    expect(res.volumeExteriorCm3).toBeCloseTo(
      res.volumeImpermeavelCm3 + res.volumePorosAbertosCm3,
      10
    );
    expect(res.volumeExteriorM3).toBeCloseTo(
      res.volumeImpermeavelM3 + res.volumePorosAbertosM3,
      15
    );
  });

  test("Caso 2: Aco 316L denso (W = D) em agua a 20 C (rho_th = 7.990 g/cm3)", () => {
    const res = calcularArquimedes({
      massaSeca: 45.0,
      massaUmida: 45.0,
      massaImersa: 39.32,
      unidadeMassa: "g",
      modoLiquido: "agua",
      temperaturaAgua: 20,
      unidadeTemperatura: "C",
      densidadeTeorica: 7.99,
      unidadeDensidade: "g/cm3",
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toEqual([]);

    expect(res.volumePorosAbertosCm3).toBe(0);
    expect(res.porosidadeAparentePct).toBe(0);
    expect(res.absorcaoLiquidoPct).toBe(0);

    expectRelativo(res.densidadeAparenteGCm3, 7.908307);
    expect(res.densidadeAparenteGCm3).toBeCloseTo(res.densidadeSolidoAparenteGCm3, 12);
    expectRelativo(res.densidadeRelativaAparente, 7.922535);
    expectRelativo(res.densificacaoPct, 98.97756);
    expectRelativo(res.porosidadeTotalPct, 1.022436);
    expectRelativo(res.porosidadeFechadaPct, 1.022436);
  });

  test("Caso 3: Pesagem em mg no Etanol (789 kg/m3) sem rho_th, invariancia de unidades e formato pt-BR", () => {
    const resA = calcularArquimedes({
      massaSeca: 850.0,
      massaUmida: 910.0,
      massaImersa: 620.0,
      unidadeMassa: "mg",
      modoLiquido: "manual",
      densidadeLiquido: 789,
      unidadeDensidade: "kg/m3",
      densidadeTeorica: "",
    });

    const resB = calcularArquimedes({
      massaSeca: 0.00085,
      massaUmida: 0.00091,
      massaImersa: 0.00062,
      unidadeMassa: "kg",
      modoLiquido: "manual",
      densidadeLiquido: 0.789,
      unidadeDensidade: "g/cm3",
      densidadeTeorica: null,
    });

    const resPtBr = calcularArquimedes({
      massaSeca: "850,0",
      massaUmida: "910,0",
      massaImersa: "620,0",
      unidadeMassa: "mg",
      modoLiquido: "manual",
      densidadeLiquido: "0,789",
      unidadeDensidade: "g/cm3",
      densidadeTeorica: "",
    });

    for (const res of [resA, resB, resPtBr]) {
      expect(res.valido).toBe(true);
      expect(res.erro).toBeNull();
      expect(res.alertas).toEqual([]);
      expect(res.densidadeTeoricaInformada).toBe(false);
      expect(res.densidadeTeoricaKgM3).toBeNull();
      expect(res.densidadeTeoricaGCm3).toBeNull();
      expect(res.densificacaoPct).toBeNull();
      expect(res.porosidadeTotalPct).toBeNull();
      expect(res.porosidadeFechadaPct).toBeNull();

      expectRelativo(res.volumeExteriorCm3, 0.3675539);
      expectRelativo(res.volumePorosAbertosCm3, 0.07604563);
      expectRelativo(res.volumeImpermeavelCm3, 0.2915082);
      expectRelativo(res.densidadeAparenteGCm3, 2.312586);
      expectRelativo(res.densidadeSolidoAparenteGCm3, 2.91587);
      expectRelativo(res.densidadeRelativaAparente, 3.695652);
      expectRelativo(res.porosidadeAparentePct, 20.68966);
      expectRelativo(res.absorcaoLiquidoPct, 7.058824);
    }

    // Invariancia entre Entrada A (mg + kg/m3) e Entrada B (kg + g/cm3)
    expect(resA.volumeExteriorCm3).toBeCloseTo(resB.volumeExteriorCm3, 10);
    expect(resA.volumePorosAbertosCm3).toBeCloseTo(resB.volumePorosAbertosCm3, 10);
    expect(resA.volumeImpermeavelCm3).toBeCloseTo(resB.volumeImpermeavelCm3, 10);
    expect(resA.densidadeAparenteKgM3).toBeCloseTo(resB.densidadeAparenteKgM3, 8);
    expect(resA.densidadeSolidoAparenteKgM3).toBeCloseTo(resB.densidadeSolidoAparenteKgM3, 8);
    expect(resA.porosidadeAparentePct).toBeCloseTo(resB.porosidadeAparentePct, 10);
    expect(resA.absorcaoLiquidoPct).toBeCloseTo(resB.absorcaoLiquidoPct, 10);
  });

  test("Caso 4a: Equivalencia termica (25 C vs 298.15 K) com Zircônia (rho_th = 6.080)", () => {
    const base = {
      massaSeca: 12.0,
      massaUmida: 12.02,
      massaImersa: 10.01,
      unidadeMassa: "g",
      modoLiquido: "agua",
      densidadeTeorica: 6.08,
      unidadeDensidade: "g/cm3",
    };

    const resC = calcularArquimedes({
      ...base,
      temperaturaAgua: 25,
      unidadeTemperatura: "C",
    });
    const resK = calcularArquimedes({
      ...base,
      temperaturaAgua: 298.15,
      unidadeTemperatura: "K",
    });

    expect(resC.valido).toBe(true);
    expect(resK.valido).toBe(true);
    expect(resC.alertas).toEqual([]);
    expect(resK.alertas).toEqual([]);

    expectRelativo(resC.densidadeAparenteGCm3, 5.952507);
    expectRelativo(resC.densidadeSolidoAparenteGCm3, 6.012331);
    expectRelativo(resC.porosidadeAparentePct, 0.9950249);
    expectRelativo(resC.porosidadeTotalPct, 2.096927);
    expectRelativo(resC.porosidadeFechadaPct, 1.101902);

    expect(resC.densidadeAparenteKgM3).toBeCloseTo(resK.densidadeAparenteKgM3, 8);
    expect(resC.densidadeSolidoAparenteKgM3).toBeCloseTo(resK.densidadeSolidoAparenteKgM3, 8);
    expect(resC.porosidadeAparentePct).toBeCloseTo(resK.porosidadeAparentePct, 10);
    expect(resC.porosidadeTotalPct).toBeCloseTo(resK.porosidadeTotalPct, 10);
    expect(resC.porosidadeFechadaPct).toBeCloseTo(resK.porosidadeFechadaPct, 10);
  });

  test("Caso 4b: Alertas fisicos quando rho_a > rho_th e quando rho_b > rho_th", () => {
    const resRhoA = calcularArquimedes({
      massaSeca: 12.0,
      massaUmida: 12.02,
      massaImersa: 10.01,
      unidadeMassa: "g",
      modoLiquido: "agua",
      temperaturaAgua: 25,
      unidadeTemperatura: "C",
      densidadeTeorica: 6.0,
      unidadeDensidade: "g/cm3",
    });

    expect(resRhoA.valido).toBe(true);
    expect(resRhoA.alertas).toHaveLength(1);
    expect(resRhoA.alertas[0]).toContain("ρa");
    expectRelativo(resRhoA.porosidadeFechadaPct, -0.203472);

    const resRhoB = calcularArquimedes({
      massaSeca: 12.0,
      massaUmida: 12.02,
      massaImersa: 10.01,
      unidadeMassa: "g",
      modoLiquido: "agua",
      temperaturaAgua: 25,
      unidadeTemperatura: "C",
      densidadeTeorica: 5.5,
      unidadeDensidade: "g/cm3",
    });

    expect(resRhoB.valido).toBe(true);
    expect(resRhoB.alertas).toHaveLength(1);
    expect(resRhoB.alertas[0]).toContain("ρb");
    expect(resRhoB.densificacaoPct).toBeGreaterThan(100);
    expect(resRhoB.porosidadeTotalPct).toBeLessThan(0);
  });

  test("Caso 4c: Caso de borda valido com S = 0", () => {
    const res = calcularArquimedes({
      massaSeca: 10,
      massaUmida: 12,
      massaImersa: 0,
      unidadeMassa: "g",
      modoLiquido: "manual",
      densidadeLiquido: 1000,
      unidadeDensidade: "kg/m3",
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toEqual([]);
    expectRelativo(res.densidadeAparenteKgM3, 833.3333);
    expect(res.densidadeSolidoAparenteKgM3).toBeCloseTo(1000, 10);
    expect(res.densidadeRelativaAparente).toBeCloseTo(1, 10);
    expectRelativo(res.porosidadeAparentePct, 16.66667);
    expect(res.absorcaoLiquidoPct).toBeCloseTo(20, 10);
  });

  test("Caso 4d: Rejeita entradas invalidas, vazias, fora da faixa e violacoes fisicas", () => {
    const entradaBase = {
      massaSeca: 10,
      massaUmida: 11,
      massaImersa: 5,
      unidadeMassa: "g",
      modoLiquido: "manual",
      densidadeLiquido: 1,
      unidadeDensidade: "g/cm3",
    };

    const entradasInvalidas = [
      null,
      undefined,
      [],
      "texto",
      // Campos vazios / nao numericos
      { ...entradaBase, massaSeca: "" },
      { ...entradaBase, massaSeca: null },
      { ...entradaBase, massaSeca: undefined },
      { ...entradaBase, massaSeca: NaN },
      { ...entradaBase, massaSeca: Infinity },
      { ...entradaBase, massaUmida: "" },
      { ...entradaBase, massaUmida: null },
      { ...entradaBase, massaUmida: NaN },
      { ...entradaBase, massaUmida: Infinity },
      { ...entradaBase, massaImersa: "" },
      { ...entradaBase, massaImersa: null },
      { ...entradaBase, massaImersa: NaN },
      { ...entradaBase, massaImersa: Infinity },
      { ...entradaBase, densidadeLiquido: "" },
      { ...entradaBase, densidadeLiquido: null },
      { ...entradaBase, densidadeLiquido: NaN },
      { ...entradaBase, densidadeLiquido: Infinity },
      // Limites fisicos de massa
      { ...entradaBase, massaSeca: 0 },
      { ...entradaBase, massaSeca: -1 },
      { ...entradaBase, massaImersa: -0.01 },
      { ...entradaBase, massaUmida: 9.5 }, // W < D
      { ...entradaBase, massaImersa: 10 }, // D <= S
      { ...entradaBase, massaSeca: 10, massaUmida: 12, massaImersa: 12 }, // D < S e W <= S
      // Densidade do liquido e densidade teorica invalidas
      { ...entradaBase, densidadeLiquido: 0 },
      { ...entradaBase, densidadeLiquido: -0.789 },
      { ...entradaBase, densidadeTeorica: 0 },
      { ...entradaBase, densidadeTeorica: -3.987 },
      { ...entradaBase, densidadeTeorica: NaN },
      { ...entradaBase, densidadeTeorica: Infinity },
      { ...entradaBase, densidadeTeorica: "abc" },
      // Temperatura invalida no modo agua
      { ...entradaBase, modoLiquido: "agua", temperaturaAgua: -1, unidadeTemperatura: "C" },
      { ...entradaBase, modoLiquido: "agua", temperaturaAgua: 101, unidadeTemperatura: "C" },
      { ...entradaBase, modoLiquido: "agua", temperaturaAgua: "", unidadeTemperatura: "C" },
      // Unidades e modos invalidos
      { ...entradaBase, unidadeMassa: "lb" },
      { ...entradaBase, unidadeDensidade: "kg/L" },
      { ...entradaBase, unidadeTemperatura: "F" },
      { ...entradaBase, modoLiquido: "oleo" },
    ];

    for (const entrada of entradasInvalidas) {
      const res = calcularArquimedes(entrada);
      expect(res.valido).toBe(false);
      expect(res.erro).toBeTruthy();
      expect(res.alertas).toEqual([]);
    }
  });
});
