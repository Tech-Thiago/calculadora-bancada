import { describe, expect, test } from "vitest";
import sistemasData from "../data/sistemasResinas.json";
import {
  calcularCuraResina,
  calcularFracaoFibraResina,
  parseRazaoMassica,
} from "../utils/calculoCuraResinas";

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

describe("Integracao com todos os 10 sistemas de sistemasResinas.json", () => {
  test("todos os 10 sistemas calculam com sucesso e consistencia de massa/volume", () => {
    expect(sistemasData.sistemas).toHaveLength(10);

    for (const s of sistemasData.sistemas) {
      const parsed = parseRazaoMassica(s.razao_massica_a_b);
      expect(parsed.valido).toBe(true);

      const usaEsteq =
        s.modo_calculo === "estequiometrico" &&
        s.parte_a.eew_g_eq != null &&
        s.parte_b.ahew_g_eq != null;

      const res = calcularCuraResina({
        modoRazao: usaEsteq ? "estequiometrico" : "massa",
        partesA: parsed.partesA,
        partesB: parsed.partesB,
        eew: s.parte_a.eew_g_eq,
        ahew: s.parte_b.ahew_g_eq,
        fatorEstequiometricoK: 1.0,
        densidadeA: s.parte_a.densidade_g_cm3,
        densidadeB: s.parte_b.densidade_g_cm3,
        densidadeCurada: s.densidade_mistura_curada_g_cm3,
        razaoVolumetricaDireta: s.razao_volumetrica_a_b,
        alvoTipo: "massa_total",
        alvoValor: 100,
        perdaPct: 0,
      });

      expect(res.valido).toBe(true);
      expect(res.erro).toBeNull();
      expect(res.massaAG + res.massaBG).toBeCloseTo(res.massaTotalG, 10);
      expect(res.volumesDisponiveis).toBe(s.conversao_volume_por_densidade);
    }
  });
});

describe("Caso 1: Dow SYLGARD 184 (10 : 1 massa, 110 g total)", () => {
  test("calcula massas, volumes, densidades e razoes sem alertas", () => {
    const res = calcularCuraResina({
      modoRazao: "massa",
      partesA: 10,
      partesB: 1,
      densidadeA: 1.11,
      densidadeB: 1.03,
      densidadeCurada: 1.03,
      alvoTipo: "massa_total",
      alvoValor: 110,
      perdaPct: 0,
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toEqual([]);
    expect(res.volumesDisponiveis).toBe(true);
    expect(res.phr).toBeCloseTo(10, 10);
    expect(res.razaoMassaAPor1B).toBeCloseTo(10, 10);

    expectRelativo(res.wtPctA, 90.90909);
    expectRelativo(res.wtPctB, 9.090909);
    expectRelativo(res.razaoVolBPor100A, 10.7767);
    expectRelativo(res.razaoVolAPor1B, 9.279279);
    expectRelativo(res.volPctA, 90.27169);
    expectRelativo(res.volPctB, 9.72831);
    expectRelativo(res.densidadeMisturaLiquidaGCm3, 1.102217);
    expect(res.densidadeEfetivaMatrizGCm3).toBe(1.03);
    expect(res.massaAG).toBeCloseTo(100, 10);
    expect(res.massaBG).toBeCloseTo(10, 10);
    expectRelativo(res.volumeAMl, 90.09009);
    expectRelativo(res.volumeBMl, 9.708738);
    expectRelativo(res.volumeTotalMl, 99.79883);
  });
});

describe("Caso 2: Smooth-Cast 300 (100 : 90 massa, sem rhoA/rhoB)", () => {
  test("calcula gravimetricamente em 190 g com alerta citando '1 : 1'", () => {
    const res = calcularCuraResina({
      modoRazao: "massa",
      partesA: 100,
      partesB: 90,
      densidadeA: null,
      densidadeB: null,
      densidadeCurada: 1.05,
      razaoVolumetricaDireta: "1 : 1",
      alvoTipo: "massa_total",
      alvoValor: 190,
      perdaPct: 0,
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.volumesDisponiveis).toBe(false);
    expect(res.phr).toBeCloseTo(90, 10);
    expect(res.massaAG).toBeCloseTo(100, 10);
    expect(res.massaBG).toBeCloseTo(90, 10);
    expect(res.volumeAMl).toBeNull();
    expect(res.volumeBMl).toBeNull();
    expect(res.volumeTotalMl).toBeNull();
    expect(res.volPctA).toBeNull();
    expect(res.razaoVolBPor100A).toBeNull();
    expect(res.densidadeMisturaLiquidaGCm3).toBeNull();
    expect(res.densidadeEfetivaMatrizGCm3).toBe(1.05);
    expect(res.alertas).toHaveLength(1);
    expect(res.alertas[0]).toContain("1 : 1");
  });

  test("rejeita alvoTipo = 'volume_total' sem densidades individuais", () => {
    const res = calcularCuraResina({
      modoRazao: "massa",
      partesA: 100,
      partesB: 90,
      densidadeA: null,
      densidadeB: null,
      densidadeCurada: 1.05,
      alvoTipo: "volume_total",
      alvoValor: 100,
    });
    expect(res.valido).toBe(false);
    expect(res.erro).toBeTruthy();
  });
});

describe("Caso 3: Modo Volume (2 : 1 v/v) + Round-trip + Modo Estequiometrico", () => {
  test("volume 2 : 1 (150 mL) e round-trip de volta para modo massa", () => {
    const resVol = calcularCuraResina({
      modoRazao: "volume",
      partesA: 2,
      partesB: 1,
      densidadeA: 1.16,
      densidadeB: 0.982,
      alvoTipo: "volume_total",
      alvoValor: 150,
      perdaPct: 0,
    });

    expect(resVol.valido).toBe(true);
    expect(resVol.alertas).toEqual([]);
    expectRelativo(resVol.phr, 42.32759);
    expectRelativo(resVol.razaoMassaAPor1B, 2.362525);
    expectRelativo(resVol.wtPctA, 70.26045);
    expectRelativo(resVol.volPctA, 66.66667);
    expectRelativo(resVol.densidadeMisturaLiquidaGCm3, 1.100667);
    expect(resVol.volumeAMl).toBeCloseTo(100, 10);
    expect(resVol.volumeBMl).toBeCloseTo(50, 10);
    expect(resVol.massaAG).toBeCloseTo(116, 10);
    expect(resVol.massaBG).toBeCloseTo(49.1, 10);
    expect(resVol.massaTotalG).toBeCloseTo(165.1, 10);

    const roundTrip = calcularCuraResina({
      modoRazao: "massa",
      partesA: 100,
      partesB: resVol.phr,
      densidadeA: 1.16,
      densidadeB: 0.982,
      alvoTipo: "volume_total",
      alvoValor: 150,
      perdaPct: 0,
    });
    expect(roundTrip.valido).toBe(true);
    expectRelativo(roundTrip.volPctA, 66.66667);
    expect(roundTrip.massaAG).toBeCloseTo(116, 8);
    expect(roundTrip.massaBG).toBeCloseTo(49.1, 8);
  });

  test("estequiometrico EEW = 187, AHEW = 24.4 (k = 1.0, k = 0.95 e alerta em k = 0.80)", () => {
    const resK1 = calcularCuraResina({
      modoRazao: "estequiometrico",
      eew: 187,
      ahew: 24.4,
      fatorEstequiometricoK: 1.0,
      densidadeA: 1.16,
      densidadeB: 0.982,
      alvoTipo: "massa_parte_a",
      alvoValor: 100,
      perdaPct: 5,
    });

    expect(resK1.valido).toBe(true);
    expect(resK1.alertas).toEqual([]);
    expectRelativo(resK1.phr, 13.04813);
    expect(resK1.massaAG).toBeCloseTo(105, 10);
    expectRelativo(resK1.massaBG, 13.70053);
    expectRelativo(resK1.massaTotalG, 118.7005);
    expectRelativo(resK1.volumeAMl, 90.51724);
    expectRelativo(resK1.volumeBMl, 13.95166);
    expectRelativo(resK1.volumeTotalMl, 104.4689);

    const resK095 = calcularCuraResina({
      modoRazao: "estequiometrico",
      eew: 187,
      ahew: 24.4,
      fatorEstequiometricoK: 0.95,
      densidadeA: 1.16,
      densidadeB: 0.982,
      alvoTipo: "massa_parte_a",
      alvoValor: 100,
      perdaPct: 0,
    });
    expect(resK095.valido).toBe(true);
    expect(resK095.alertas).toEqual([]);
    expectRelativo(resK095.phr, 12.39572);
    expectRelativo(resK095.massaBG, 12.39572);
    expectRelativo(resK095.massaTotalG, 112.3957);

    const resK080 = calcularCuraResina({
      modoRazao: "estequiometrico",
      eew: 187,
      ahew: 24.4,
      fatorEstequiometricoK: 0.8,
      densidadeA: 1.16,
      densidadeB: 0.982,
      alvoTipo: "massa_parte_a",
      alvoValor: 100,
      perdaPct: 0,
    });
    expect(resK080.valido).toBe(true);
    expect(resK080.alertas).toHaveLength(1);
  });
});

describe("Caso 4: Fracao Fibra/Carga, parseRazaoMassica e Matriz de Erros", () => {
  test("conversao 40% vol com decomposicao A/B e round-trip para % wt", () => {
    const resVol = calcularFracaoFibraResina({
      modoFracao: "vol",
      fracaoFibraPct: 40,
      densidadeFibra: 1.78,
      densidadeMatriz: 1.16,
      alvoTipo: "volume_total",
      alvoValor: 100,
      perdaPct: 0,
      phrEndurecedor: 13,
      densidadeA: 1.16,
      densidadeB: 0.982,
    });

    expect(resVol.valido).toBe(true);
    expect(resVol.alertas).toEqual([]);
    expectRelativo(resVol.densidadeCompositaGCm3, 1.408);
    expectRelativo(resVol.wtFibraPct, 50.56818);
    expectRelativo(resVol.massaTotalG, 140.8);
    expectRelativo(resVol.massaFibraG, 71.2);
    expectRelativo(resVol.massaMatrizG, 69.6);
    expectRelativo(resVol.massaParteAG, 61.59292);
    expectRelativo(resVol.massaParteBG, 8.00708);
    expectRelativo(resVol.volumeParteAMl, 53.09735);
    expectRelativo(resVol.volumeParteBMl, 8.153849);

    const roundTripWt = calcularFracaoFibraResina({
      modoFracao: "wt",
      fracaoFibraPct: 50.5681818,
      densidadeFibra: 1.78,
      densidadeMatriz: 1.16,
      alvoTipo: "massa_total",
      alvoValor: 140.8,
      perdaPct: 0,
    });
    expect(roundTripWt.valido).toBe(true);
    expectRelativo(roundTripWt.volFibraPct, 40.0);
  });

  test("30% wt (200 g) e alerta > 70% vol com virgula pt-BR", () => {
    const resWt = calcularFracaoFibraResina({
      modoFracao: "wt",
      fracaoFibraPct: 30,
      densidadeFibra: 1.78,
      densidadeMatriz: 1.16,
      alvoTipo: "massa_total",
      alvoValor: 200,
      perdaPct: 0,
    });
    expect(resWt.valido).toBe(true);
    expect(resWt.alertas).toEqual([]);
    expectRelativo(resWt.densidadeCompositaGCm3, 1.295358);
    expectRelativo(resWt.volFibraPct, 21.83187);
    expectRelativo(resWt.volumeTotalCm3, 154.3975);

    const resAlto = calcularFracaoFibraResina({
      modoFracao: "vol",
      fracaoFibraPct: "72,5",
      densidadeFibra: "1,78",
      densidadeMatriz: "1,16",
      alvoTipo: "volume_total",
      alvoValor: "100",
      perdaPct: "0",
    });
    expect(resAlto.valido).toBe(true);
    expect(resAlto.volFibraPct).toBeCloseTo(72.5, 10);
    expect(resAlto.alertas).toHaveLength(1);
  });

  test("parseRazaoMassica valido e invalido", () => {
    const r1 = parseRazaoMassica("100 : 13.0");
    expect(r1.valido).toBe(true);
    expect(r1.partesA).toBe(100);
    expect(r1.partesB).toBe(13);
    expect(r1.phr).toBeCloseTo(13, 10);

    const r2 = parseRazaoMassica("10 : 1");
    expect(r2.valido).toBe(true);
    expect(r2.phr).toBeCloseTo(10, 10);

    for (const invalido of ["100 : 0", "100", "-10 : 1", "10 : 2 : 1", "", null, undefined]) {
      expect(parseRazaoMassica(invalido).valido).toBe(false);
    }
  });

  test("matriz completa de entradas invalidas em calcularCuraResina e calcularFracaoFibraResina", () => {
    const baseCura = {
      modoRazao: "massa",
      partesA: 100,
      partesB: 13,
      densidadeA: 1.16,
      densidadeB: 0.982,
      alvoTipo: "massa_total",
      alvoValor: 100,
      perdaPct: 0,
    };

    const curasInvalidas = [
      null,
      undefined,
      [],
      true,
      "texto",
      { ...baseCura, modoRazao: "invalido" },
      { ...baseCura, alvoTipo: "invalido" },
      { ...baseCura, alvoValor: "" },
      { ...baseCura, alvoValor: 0 },
      { ...baseCura, alvoValor: -10 },
      { ...baseCura, alvoValor: NaN },
      { ...baseCura, alvoValor: Infinity },
      { ...baseCura, perdaPct: -1 },
      { ...baseCura, partesA: 0 },
      { ...baseCura, partesB: -5 },
      { ...baseCura, densidadeA: 0 },
      { ...baseCura, densidadeB: -1 },
      { ...baseCura, densidadeCurada: 0 },
      { ...baseCura, modoRazao: "volume", densidadeA: "" },
      { ...baseCura, modoRazao: "volume", densidadeB: null },
      { ...baseCura, modoRazao: "estequiometrico", eew: 0, ahew: 24.4 },
      { ...baseCura, modoRazao: "estequiometrico", eew: 187, ahew: -1 },
      { ...baseCura, modoRazao: "estequiometrico", eew: 187, ahew: 24.4, fatorEstequiometricoK: 0 },
    ];
    for (const c of curasInvalidas) {
      const r = calcularCuraResina(c);
      expect(r.valido).toBe(false);
      expect(r.erro).toBeTruthy();
      expect(r.alertas).toEqual([]);
    }

    const baseFibra = {
      modoFracao: "vol",
      fracaoFibraPct: 40,
      densidadeFibra: 1.78,
      densidadeMatriz: 1.16,
      alvoTipo: "volume_total",
      alvoValor: 100,
      perdaPct: 0,
    };

    const fibrasInvalidas = [
      null,
      undefined,
      [],
      { ...baseFibra, modoFracao: "at" },
      { ...baseFibra, alvoTipo: "massa_parte_a" },
      { ...baseFibra, fracaoFibraPct: -1 },
      { ...baseFibra, fracaoFibraPct: 100.1 },
      { ...baseFibra, fracaoFibraPct: "" },
      { ...baseFibra, densidadeMatriz: 0 },
      { ...baseFibra, densidadeFibra: -1.5 },
      { ...baseFibra, alvoValor: 0 },
      { ...baseFibra, perdaPct: -5 },
      { ...baseFibra, phrEndurecedor: -1 },
      { ...baseFibra, densidadeA: 0 },
      { ...baseFibra, densidadeB: -0.5 },
    ];
    for (const c of fibrasInvalidas) {
      const r = calcularFracaoFibraResina(c);
      expect(r.valido).toBe(false);
      expect(r.erro).toBeTruthy();
      expect(r.alertas).toEqual([]);
    }
  });
});
