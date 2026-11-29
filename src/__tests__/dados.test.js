import { describe, expect, test } from "vitest";
import reagentesData from "../data/reagentes.json";
import sistemasData from "../data/sistemasResinas.json";

const IDS_ORIGINAIS_REAGENTES = [
  "epoxi_dgeba",
  "epoxi_dgebf",
  "epoxi_novolac",
  "poliester_insaturado",
  "silicone_pdms",
  "endurecedor_teta",
  "endurecedor_deta",
  "endurecedor_ipda",
  "endurecedor_jeffamine_d230",
  "endurecedor_dds",
  "catalisador_mekp",
  "pla",
  "pead",
  "fibra_carbono_padrao",
  "fibra_vidro_e",
  "sic_beta",
  "al2o3_alfa",
  "tio2_anatase",
  "silica_fumada",
  "talco_mineral",
  "caco3_calcita",
];

const MODULOS_VALIDOS = new Set([
  "compositos",
  "polimeros",
  "ceramica",
  "metais",
  "arquimedes",
]);

const ESTADOS_VALIDOS = new Set(["liquido", "solido"]);
const PAPEIS_POLIMEROS_VALIDOS = new Set(["resina", "endurecedor", "carga"]);
const CAMPOS_NUMERICOS_POLIMEROS = [
  "eew_g_eq",
  "ahew_g_eq",
  "aew_g_eq",
  "oh_ew_g_eq",
  "oh_valor_mg_koh_g",
  "nco_ew_g_eq",
  "nco_pct",
  "phr_padrao",
];

const FAMILIAS_SISTEMA_VALIDAS = new Set([
  "epoxi",
  "poliester",
  "ester_vinilica",
  "poliuretano",
  "silicone_rtv2",
]);

const MODOS_CALCULO_VALIDOS = new Set([
  "estequiometrico",
  "phr",
  "razao_massica",
]);

function normalizarTexto(valor) {
  return String(valor ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

describe("Banco de dados: reagentes.json (Fase 1)", () => {
  test("schemaVersion === 1, array valido e exatamente 66 registros", () => {
    expect(reagentesData.schemaVersion).toBe(1);
    expect(Array.isArray(reagentesData.reagentes)).toBe(true);
    expect(reagentesData.reagentes).toHaveLength(66);
  });

  test("preserva todos os 21 ids originais sem duplicatas de id ou nome", () => {
    const ids = reagentesData.reagentes.map((r) => r.id);
    const idSet = new Set(ids);
    expect(idSet.size).toBe(reagentesData.reagentes.length);

    for (const idOriginal of IDS_ORIGINAIS_REAGENTES) {
      expect(idSet.has(idOriginal)).toBe(true);
    }

    const nomesNormalizados = reagentesData.reagentes.map((r) =>
      normalizarTexto(r.nome)
    );
    expect(new Set(nomesNormalizados).size).toBe(reagentesData.reagentes.length);
  });

  test("todos os 66 reagentes cumprem o esquema, faixas fisicas e regra de fonte", () => {
    for (const r of reagentesData.reagentes) {
      expect(typeof r.id).toBe("string");
      expect(r.id.trim().length).toBeGreaterThan(0);

      expect(typeof r.nome).toBe("string");
      expect(r.nome.trim().length).toBeGreaterThan(0);

      expect(Array.isArray(r.apelidos)).toBe(true);
      expect(r.apelidos.length).toBeGreaterThan(0);
      for (const apelido of r.apelidos) {
        expect(typeof apelido).toBe("string");
        expect(apelido.trim().length).toBeGreaterThan(0);
      }

      expect(ESTADOS_VALIDOS.has(r.estado)).toBe(true);

      expect(Array.isArray(r.modulos)).toBe(true);
      expect(r.modulos.length).toBeGreaterThan(0);
      for (const mod of r.modulos) {
        expect(MODULOS_VALIDOS.has(mod)).toBe(true);
      }

      expect(typeof r.densidade_g_cm3).toBe("number");
      expect(Number.isFinite(r.densidade_g_cm3)).toBe(true);
      expect(r.densidade_g_cm3).toBeGreaterThan(0.05);
      expect(r.densidade_g_cm3).toBeLessThan(25);

      expect(typeof r.pureza_padrao_pct).toBe("number");
      expect(Number.isFinite(r.pureza_padrao_pct)).toBe(true);
      expect(r.pureza_padrao_pct).toBeGreaterThan(0);
      expect(r.pureza_padrao_pct).toBeLessThanOrEqual(100);

      if (r.massa_molar_g_mol !== null) {
        expect(typeof r.massa_molar_g_mol).toBe("number");
        expect(Number.isFinite(r.massa_molar_g_mol)).toBe(true);
        expect(r.massa_molar_g_mol).toBeGreaterThan(0);
      }

      expect(Array.isArray(r.alertas)).toBe(true);
      for (const alerta of r.alertas) {
        expect(typeof alerta).toBe("string");
        expect(alerta.trim().length).toBeGreaterThan(0);
      }

      expect(typeof r.fonte).toBe("string");
      expect(r.fonte.trim().length).toBeGreaterThan(0);

      expect(typeof r.especifico).toBe("object");
      expect(r.especifico).not.toBeNull();
      expect(Array.isArray(r.especifico)).toBe(false);

      if (r.especifico.polimeros !== undefined) {
        const pol = r.especifico.polimeros;
        expect(typeof pol).toBe("object");
        expect(pol).not.toBeNull();
        expect(PAPEIS_POLIMEROS_VALIDOS.has(pol.papel)).toBe(true);

        for (const campo of CAMPOS_NUMERICOS_POLIMEROS) {
          if (pol[campo] !== undefined && pol[campo] !== null) {
            expect(typeof pol[campo]).toBe("number");
            expect(Number.isFinite(pol[campo])).toBe(true);
            expect(pol[campo]).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  test("presenca explicita de oxido_zinco (ZnO) e pvc_rigido (PVC-U)", () => {
    const zno = reagentesData.reagentes.find((r) => r.id === "oxido_zinco");
    expect(zno).toBeDefined();
    expect(zno.formula).toBe("ZnO");
    expect(zno.densidade_g_cm3).toBe(5.606);
    expect(zno.massa_molar_g_mol).toBe(81.38);
    expect(zno.fonte.trim().length).toBeGreaterThan(0);

    const pvc = reagentesData.reagentes.find((r) => r.id === "pvc_rigido");
    expect(pvc).toBeDefined();
    expect(pvc.nome).toContain("PVC-U");
    expect(pvc.densidade_g_cm3).toBe(1.4);
    expect(pvc.formula).toBe("(C2H3Cl)n");
    expect(pvc.fonte.trim().length).toBeGreaterThan(0);
  });

  test("compatibilidade com filtro de ModuloCompositos.jsx", () => {
    const itensCompositos = reagentesData.reagentes.filter(
      (r) => r.modulos.includes("compositos") && r.densidade_g_cm3
    );
    expect(itensCompositos.length).toBeGreaterThan(20);
    for (const r of itensCompositos) {
      expect(typeof r.nome).toBe("string");
      expect(Number.isFinite(r.densidade_g_cm3)).toBe(true);
      expect(r.densidade_g_cm3).toBeGreaterThan(0);
    }
  });
});

describe("Banco de dados: sistemasResinas.json (Fase 1)", () => {
  const reagentesById = new Map(
    reagentesData.reagentes.map((r) => [r.id, r])
  );

  test("schemaVersion === 1, array valido e exatamente 10 sistemas sem duplicatas", () => {
    expect(sistemasData.schemaVersion).toBe(1);
    expect(Array.isArray(sistemasData.sistemas)).toBe(true);
    expect(sistemasData.sistemas).toHaveLength(10);

    const ids = sistemasData.sistemas.map((s) => s.id);
    expect(new Set(ids).size).toBe(10);

    const nomes = sistemasData.sistemas.map((s) => normalizarTexto(s.nome));
    expect(new Set(nomes).size).toBe(10);
  });

  test("esquema, integridade referencial e consistencia de densidade/volume para todos os sistemas", () => {
    for (const s of sistemasData.sistemas) {
      expect(typeof s.id).toBe("string");
      expect(s.id.trim().length).toBeGreaterThan(0);
      expect(typeof s.nome).toBe("string");
      expect(s.nome.trim().length).toBeGreaterThan(0);

      expect(FAMILIAS_SISTEMA_VALIDAS.has(s.familia)).toBe(true);
      expect(MODOS_CALCULO_VALIDOS.has(s.modo_calculo)).toBe(true);

      expect(typeof s.phr_padrao).toBe("number");
      expect(Number.isFinite(s.phr_padrao)).toBe(true);
      expect(s.phr_padrao).toBeGreaterThan(0);

      expect(typeof s.razao_massica_a_b).toBe("string");
      expect(s.razao_massica_a_b.trim().length).toBeGreaterThan(0);

      expect(typeof s.observacao_densidade).toBe("string");
      expect(s.observacao_densidade.trim().length).toBeGreaterThan(0);

      expect(typeof s.fonte).toBe("string");
      expect(s.fonte.trim().length).toBeGreaterThan(0);

      for (const parte of [s.parte_a, s.parte_b]) {
        expect(parte).toBeDefined();
        expect(typeof parte.nome).toBe("string");
        expect(parte.nome.trim().length).toBeGreaterThan(0);

        if (parte.id_reagente !== null) {
          expect(reagentesById.has(parte.id_reagente)).toBe(true);
        }

        if (parte.densidade_g_cm3 !== null) {
          expect(typeof parte.densidade_g_cm3).toBe("number");
          expect(Number.isFinite(parte.densidade_g_cm3)).toBe(true);
          expect(parte.densidade_g_cm3).toBeGreaterThan(0.5);
          expect(parte.densidade_g_cm3).toBeLessThan(3.0);
        }
      }

      if (s.densidade_mistura_curada_g_cm3 !== null) {
        expect(typeof s.densidade_mistura_curada_g_cm3).toBe("number");
        expect(Number.isFinite(s.densidade_mistura_curada_g_cm3)).toBe(true);
        expect(s.densidade_mistura_curada_g_cm3).toBeGreaterThan(0.5);
        expect(s.densidade_mistura_curada_g_cm3).toBeLessThan(3.0);
      }

      const esperadoConvVolume = Boolean(
        s.parte_a.densidade_g_cm3 > 0 && s.parte_b.densidade_g_cm3 > 0
      );
      expect(s.conversao_volume_por_densidade).toBe(esperadoConvVolume);
    }
  });

  test("assercoes explicitas em sis_silicone_sylgard_184 e sis_pu2k_smooth_cast_300", () => {
    const sylgard = sistemasData.sistemas.find(
      (s) => s.id === "sis_silicone_sylgard_184"
    );
    expect(sylgard).toBeDefined();
    expect(sylgard.parte_a.densidade_g_cm3).toBe(1.11);
    expect(sylgard.parte_b.densidade_g_cm3).toBe(1.03);
    expect(sylgard.densidade_mistura_curada_g_cm3).toBe(1.03);
    expect(sylgard.conversao_volume_por_densidade).toBe(true);
    expect(sylgard.razao_massica_a_b).toBe("10 : 1");

    const smoothCast = sistemasData.sistemas.find(
      (s) => s.id === "sis_pu2k_smooth_cast_300"
    );
    expect(smoothCast).toBeDefined();
    expect(smoothCast.parte_a.densidade_g_cm3).toBeNull();
    expect(smoothCast.parte_b.densidade_g_cm3).toBeNull();
    expect(smoothCast.densidade_mistura_curada_g_cm3).toBe(1.05);
    expect(smoothCast.razao_massica_a_b).toBe("100 : 90");
    expect(smoothCast.razao_volumetrica_a_b).toBe("1 : 1");
    expect(smoothCast.conversao_volume_por_densidade).toBe(false);
    expect(smoothCast.observacao_densidade.trim().length).toBeGreaterThan(0);
  });
});
