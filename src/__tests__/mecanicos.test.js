import { describe, expect, test } from "vitest";
import {
  calcularAreaSecao,
  calcularEnsaioMecanico,
  converterEngenhariaVerdadeira,
  converterForca,
  converterTensao,
} from "../utils/calculoMecanicos";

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

describe("Conversores unitarios (converterForca e converterTensao)", () => {
  test("conversoes exatas de forca: N, kN e kgf", () => {
    const f1 = converterForca(1000, "N", "kN");
    expect(f1.valido).toBe(true);
    expect(f1.valorConvertido).toBe(1);
    expect(f1.valorN).toBe(1000);
    expect(f1.valorKN).toBe(1);

    const f2 = converterForca(100, "kgf", "N");
    expect(f2.valido).toBe(true);
    expect(f2.valorConvertido).toBeCloseTo(980.665, 6);
    expect(f2.valorN).toBeCloseTo(980.665, 6);
  });

  test("conversoes exatas de tensao: Pa, MPa, GPa e kgf/mm2", () => {
    const t1 = converterTensao(1, "kgf/mm2", "MPa");
    expect(t1.valido).toBe(true);
    expect(t1.valorConvertido).toBeCloseTo(9.80665, 6);
    expect(t1.valorMPa).toBeCloseTo(9.80665, 6);

    const t2 = converterTensao(1, "GPa", "MPa");
    expect(t2.valido).toBe(true);
    expect(t2.valorConvertido).toBe(1000);
    expect(t2.valorMPa).toBe(1000);
    expect(t2.valorPa).toBe(1e9);
  });

  test("rejeita unidades desconhecidas e entradas invalidas em forca e tensao", () => {
    const invalidos = ["", "   ", null, undefined, NaN, Infinity, -Infinity, "abc", "1 2"];
    for (const v of invalidos) {
      expect(converterForca(v, "N", "kN").valido).toBe(false);
      expect(converterTensao(v, "MPa", "Pa").valido).toBe(false);
    }

    expect(converterForca(100, "lbf", "N").valido).toBe(false);
    expect(converterForca(100, "N", "dyn").valido).toBe(false);
    expect(converterTensao(100, "psi", "MPa").valido).toBe(false);
    expect(converterTensao(100, "MPa", "bar").valido).toBe(false);
  });
});

describe("Geometrias (calcularAreaSecao)", () => {
  test("calcula areas circular, retangular e tubular corretamente", () => {
    const circ = calcularAreaSecao({
      geometria: "circular",
      unidadeDimensao: "mm",
      diametro: 12.5,
    });
    expect(circ.valido).toBe(true);
    expectRelativo(circ.areaMm2, 122.7185);
    expect(circ.espessuraParedeMm).toBeNull();

    const ret = calcularAreaSecao({
      geometria: "retangular",
      unidadeDimensao: "cm",
      largura: 1.25,
      espessura: 0.4,
    });
    expect(ret.valido).toBe(true);
    expect(ret.areaMm2).toBeCloseTo(50, 10);

    const tub = calcularAreaSecao({
      geometria: "tubular",
      unidadeDimensao: "mm",
      diametroExterno: 20,
      diametroInterno: 12,
    });
    expect(tub.valido).toBe(true);
    expectRelativo(tub.areaMm2, 201.0619);
    expect(tub.espessuraParedeMm).toBeCloseTo(4.0, 10);
  });

  test("invariancia entre mm, cm e m", () => {
    const mm = calcularAreaSecao({
      geometria: "tubular",
      unidadeDimensao: "mm",
      diametroExterno: 20,
      diametroInterno: 12,
    });
    const cm = calcularAreaSecao({
      geometria: "tubular",
      unidadeDimensao: "cm",
      diametroExterno: 2.0,
      diametroInterno: 1.2,
    });
    const m = calcularAreaSecao({
      geometria: "tubular",
      unidadeDimensao: "m",
      diametroExterno: 0.02,
      diametroInterno: 0.012,
    });

    expect(mm.areaM2).toBeCloseTo(cm.areaM2, 12);
    expect(mm.areaM2).toBeCloseTo(m.areaM2, 12);
    expect(mm.areaMm2).toBeCloseTo(cm.areaMm2, 10);
    expect(mm.areaMm2).toBeCloseTo(m.areaMm2, 10);
    expect(mm.espessuraParedeMm).toBeCloseTo(cm.espessuraParedeMm, 10);
    expect(mm.espessuraParedeMm).toBeCloseTo(m.espessuraParedeMm, 10);
  });

  test("rejeita dimensoes <= 0, D_int < 0, D_int >= D_ext e geometria/unidade invalida", () => {
    const invalidos = [
      null,
      [],
      { geometria: "circular", unidadeDimensao: "mm", diametro: 0 },
      { geometria: "circular", unidadeDimensao: "mm", diametro: -5 },
      { geometria: "retangular", unidadeDimensao: "mm", largura: 0, espessura: 4 },
      { geometria: "retangular", unidadeDimensao: "mm", largura: 10, espessura: -1 },
      { geometria: "tubular", unidadeDimensao: "mm", diametroExterno: 0, diametroInterno: 0 },
      { geometria: "tubular", unidadeDimensao: "mm", diametroExterno: 20, diametroInterno: -0.1 },
      { geometria: "tubular", unidadeDimensao: "mm", diametroExterno: 20, diametroInterno: 20 },
      { geometria: "tubular", unidadeDimensao: "mm", diametroExterno: 20, diametroInterno: 22 },
      { geometria: "hexagonal", unidadeDimensao: "mm", diametro: 10 },
      { geometria: "circular", unidadeDimensao: "in", diametro: 10 },
    ];

    for (const caso of invalidos) {
      expect(calcularAreaSecao(caso).valido).toBe(false);
    }
  });
});

describe("calcularEnsaioMecanico (ASTM E8 / E9)", () => {
  test("Caso 1: Tracao Circular Elastica (Aco 1020 ASTM E8, N e mm)", () => {
    const res = calcularEnsaioMecanico({
      tipoEnsaio: "tracao",
      geometria: "circular",
      unidadeDimensao: "mm",
      diametro: 12.5,
      unidadeForca: "N",
      forca: 25000,
      unidadeComprimento: "mm",
      comprimentoInicial: 50.0,
      modoDeformacao: "deltaL",
      deformacaoValor: 0.05,
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toEqual([]);

    expectRelativo(res.areaInicialMm2, 122.7185);
    expectRelativo(res.areaInstantaneaMm2, 122.5959);
    expect(res.comprimentoFinalMm).toBeCloseTo(50.05, 10);
    expectRelativo(res.deformacaoEng, 0.001);
    expectRelativo(res.deformacaoVerd, 0.0009995003);
    expectRelativo(res.tensaoEngMPa, 203.7183);
    expectRelativo(res.tensaoVerdMPa, 203.922);
    expectRelativo(res.tensaoEngKgfMm2, 20.77349);
    expectRelativo(res.moduloYoungGPa, 203.7183);
  });

  test("Caso 2: Tracao Retangular Plastica (kN e cm, comprimentoFinal)", () => {
    const res = calcularEnsaioMecanico({
      tipoEnsaio: "tracao",
      geometria: "retangular",
      unidadeDimensao: "cm",
      largura: 1.25,
      espessura: 0.4,
      unidadeForca: "kN",
      forca: 15.5,
      unidadeComprimento: "cm",
      comprimentoInicial: 5.0,
      modoDeformacao: "comprimentoFinal",
      deformacaoValor: 6.4,
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toHaveLength(2);

    expectRelativo(res.areaInicialMm2, 50.0);
    expectRelativo(res.areaInstantaneaMm2, 39.0625);
    expectRelativo(res.deltaLMm, 14.0);
    expectRelativo(res.deformacaoEngPct, 28.0);
    expectRelativo(res.deformacaoVerdPct, 24.68601);
    expectRelativo(res.tensaoEngMPa, 310.0);
    expectRelativo(res.tensaoVerdMPa, 396.8);
    expectRelativo(res.moduloYoungMPa, 1107.143);
  });

  test("Caso 3: Compressao Tubular (kgf e mm) e disparo de 2 alertas acima de 20%", () => {
    const res = calcularEnsaioMecanico({
      tipoEnsaio: "compressao",
      geometria: "tubular",
      unidadeDimensao: "mm",
      diametroExterno: 20.0,
      diametroInterno: 12.0,
      unidadeForca: "kgf",
      forca: 5000,
      unidadeComprimento: "mm",
      comprimentoInicial: 40.0,
      modoDeformacao: "deltaL",
      deformacaoValor: 2.0,
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toHaveLength(1);

    expectRelativo(res.espessuraParedeMm, 4.0);
    expectRelativo(res.entradasSI.forcaN, 49033.25);
    expectRelativo(res.areaInicialMm2, 201.0619);
    expectRelativo(res.areaInstantaneaMm2, 211.6441);
    expectRelativo(res.comprimentoFinalMm, 38.0);
    expectRelativo(res.deformacaoEngPct, 5.0);
    expectRelativo(res.deformacaoVerdPct, 5.129329);
    expectRelativo(res.tensaoEngMPa, 243.8714);
    expectRelativo(res.tensaoVerdMPa, 231.6778);
    expect(res.tensaoVerdMPa).toBeLessThan(res.tensaoEngMPa);
    expectRelativo(res.moduloYoungGPa, 4.877428);

    // Compressao > 20% dispara 2 alertas (>2% e >20%)
    const resGrande = calcularEnsaioMecanico({
      tipoEnsaio: "compressao",
      geometria: "tubular",
      unidadeDimensao: "mm",
      diametroExterno: 20.0,
      diametroInterno: 12.0,
      unidadeForca: "kgf",
      forca: 5000,
      unidadeComprimento: "mm",
      comprimentoInicial: 40.0,
      modoDeformacao: "deltaL",
      deformacaoValor: 10.0, // 25%
    });
    expect(resGrande.valido).toBe(true);
    expect(resGrande.alertas).toHaveLength(2);
  });

  test("Caso 4a: e = 0 com virgula pt-BR retorna moduloYoung nulo e tensaoEng === tensaoVerd", () => {
    const res = calcularEnsaioMecanico({
      tipoEnsaio: "tracao",
      geometria: "circular",
      unidadeDimensao: "mm",
      diametro: "10,0",
      unidadeForca: "kN",
      forca: "12,5",
      unidadeComprimento: "mm",
      comprimentoInicial: "50,0",
      modoDeformacao: "deltaL",
      deformacaoValor: "0",
    });

    expect(res.valido).toBe(true);
    expect(res.erro).toBeNull();
    expect(res.alertas).toEqual([]);
    expect(res.moduloYoungPa).toBeNull();
    expect(res.moduloYoungMPa).toBeNull();
    expect(res.moduloYoungGPa).toBeNull();
    expect(res.tensaoEngMPa).toBe(res.tensaoVerdMPa);
    expectRelativo(res.tensaoEngMPa, 159.1549);
  });
});

describe("Conversor Bidirecional (converterEngenhariaVerdadeira) e Matriz de Erros", () => {
  test("Round-trip Tracao (350 MPa, 15% <-> 402.5 MPa, 13.97620%)", () => {
    const ida = converterEngenhariaVerdadeira({
      tipoEnsaio: "tracao",
      direcao: "eng_para_verd",
      tensao: 350,
      unidadeTensao: "MPa",
      deformacao: 15,
      unidadeDeformacao: "pct",
    });
    expect(ida.valido).toBe(true);
    expectRelativo(ida.tensaoVerdMPa, 402.5);
    expectRelativo(ida.deformacaoVerdPct, 13.9762);

    const volta = converterEngenhariaVerdadeira({
      tipoEnsaio: "tracao",
      direcao: "verd_para_eng",
      tensao: ida.tensaoVerdMPa,
      unidadeTensao: "MPa",
      deformacao: ida.deformacaoVerdPct,
      unidadeDeformacao: "pct",
    });
    expect(volta.valido).toBe(true);
    expect(volta.tensaoEngMPa).toBeCloseTo(350, 10);
    expect(volta.deformacaoEngPct).toBeCloseTo(15, 10);
  });

  test("Round-trip Compressao (200 MPa, 0.10 <-> 180 MPa, 10.53605%)", () => {
    const ida = converterEngenhariaVerdadeira({
      tipoEnsaio: "compressao",
      direcao: "eng_para_verd",
      tensao: 200,
      unidadeTensao: "MPa",
      deformacao: 0.1,
      unidadeDeformacao: "fracao",
    });
    expect(ida.valido).toBe(true);
    expectRelativo(ida.tensaoVerdMPa, 180.0);
    expectRelativo(ida.deformacaoVerdPct, 10.53605);

    const volta = converterEngenhariaVerdadeira({
      tipoEnsaio: "compressao",
      direcao: "verd_para_eng",
      tensao: ida.tensaoVerdMPa,
      unidadeTensao: "MPa",
      deformacao: ida.deformacaoVerd,
      unidadeDeformacao: "fracao",
    });
    expect(volta.valido).toBe(true);
    expect(volta.tensaoEngMPa).toBeCloseTo(200, 10);
    expect(volta.deformacaoEngPct).toBeCloseTo(10, 10);
  });

  test("Matriz de erros: entradas invalidas e limites fisicos", () => {
    const base = {
      tipoEnsaio: "tracao",
      geometria: "circular",
      unidadeDimensao: "mm",
      diametro: 10,
      unidadeForca: "N",
      forca: 1000,
      unidadeComprimento: "mm",
      comprimentoInicial: 50,
      modoDeformacao: "deltaL",
      deformacaoValor: 0.1,
    };

    const ensaiosInvalidos = [
      null,
      undefined,
      [],
      "texto",
      true,
      { ...base, forca: "" },
      { ...base, forca: null },
      { ...base, forca: NaN },
      { ...base, forca: Infinity },
      { ...base, forca: true },
      { ...base, forca: {} },
      { ...base, forca: -1 },
      { ...base, comprimentoInicial: 0 },
      { ...base, comprimentoInicial: -10 },
      { ...base, comprimentoInicial: "" },
      { ...base, deformacaoValor: "" },
      { ...base, deformacaoValor: NaN },
      { ...base, deformacaoValor: -0.1 },
      { ...base, tipoEnsaio: "compressao", deformacaoValor: 50 }, // deltaL >= L0
      { ...base, tipoEnsaio: "compressao", deformacaoValor: 60 },
      { ...base, modoDeformacao: "comprimentoFinal", deformacaoValor: 49 }, // Lf < L0 em tracao
      { ...base, tipoEnsaio: "compressao", modoDeformacao: "comprimentoFinal", deformacaoValor: 0 }, // Lf <= 0
      { ...base, tipoEnsaio: "compressao", modoDeformacao: "comprimentoFinal", deformacaoValor: 55 }, // Lf > L0
      { ...base, tipoEnsaio: "flexao" },
      { ...base, unidadeComprimento: "km" },
      { ...base, modoDeformacao: "percentual" },
    ];

    for (const caso of ensaiosInvalidos) {
      const res = calcularEnsaioMecanico(caso);
      expect(res.valido).toBe(false);
      expect(res.erro).toBeTruthy();
      expect(res.alertas).toEqual([]);
    }

    const conversoesInvalidas = [
      null,
      [],
      { tipoEnsaio: "compressao", direcao: "eng_para_verd", tensao: 100, deformacao: 1, unidadeDeformacao: "fracao" },
      { tipoEnsaio: "compressao", direcao: "eng_para_verd", tensao: 100, deformacao: 100, unidadeDeformacao: "pct" },
      { tipoEnsaio: "compressao", direcao: "eng_para_verd", tensao: 100, deformacao: 120, unidadeDeformacao: "pct" },
      { tipoEnsaio: "tracao", direcao: "eng_para_verd", tensao: -10, deformacao: 0.1 },
      { tipoEnsaio: "tracao", direcao: "eng_para_verd", tensao: 100, deformacao: -0.1 },
      { tipoEnsaio: "tracao", direcao: "eng_para_verd", tensao: "", deformacao: 0.1 },
      { tipoEnsaio: "tracao", direcao: "invalida", tensao: 100, deformacao: 0.1 },
      { tipoEnsaio: "tracao", direcao: "eng_para_verd", tensao: 100, deformacao: 0.1, unidadeDeformacao: "rad" },
    ];

    for (const caso of conversoesInvalidas) {
      const res = converterEngenhariaVerdadeira(caso);
      expect(res.valido).toBe(false);
      expect(res.erro).toBeTruthy();
    }
  });
});
