# Equipe de Agentes — LabCalc (calculadora-bancada)

## Arquitetura da Equipe (5 agentes)
- **[Lead]**: Orquestra o roadmap em fases, comunica-se com o usuário, mantém este arquivo `team.md` e só avança para a fase seguinte após aprovação explícita ("ok" / "pode seguir").
- **[Curador]**: Especialista em bancos de dados de Engenharia de Materiais (resinas/endurecedores, metais/ligas, cerâmicas e fibras/compósitos). Pesquisa e organiza propriedades reais seguindo o formato do projeto. **Regra rígida:** nunca inventar valores; todo material deve incluir o campo `fonte` (norma ASTM/ISO, Callister, ASM Handbook, CRC Handbook ou datasheet técnico) e unidades padronizadas.
- **[Engenheiro]**: Define equações exatas, normas (ASTM/ISO), conversões SI/bancada, restrições físicas e casos de teste de referência para cada módulo. Nunca escreve código React.
- **[Dev]**: Implementa os arquivos de dados, a lógica pura (`src/utils/`) e a UI em React + Vite (`src/modules/`), mantendo o padrão visual de `ModuloCompositos.jsx`, `ModuloMetais.jsx` e `ModuloArquimedes.jsx` (sem `uppercase` em símbolos gregos/físicos e com subscritos `<sub>` legíveis). Nunca altera testes para forçar aprovação.
- **[Checker]**: Valida o esquema do banco de dados (zero duplicatas, zero campos vazios inválidos, faixas físicas coerentes), escreve e executa os testes no Vitest (`src/__tests__/`), roda `npm run lint` e `npm run build` e atribui nota de 1 a 5 (mínimo **4** para aprovação; máximo 2 rodadas de correção).

## Fluxo Geral e Gate de Aprovação
- Fluxo de dados (Fase 1): `[Lead] -> [Curador] -> Aprovação Humana -> [Dev] -> [Checker] -> Aprovação Humana`
- Fluxo de módulos (Fases 2–5): `[Lead] -> [Engenheiro] -> [Dev] -> [Checker] -> Aprovação Humana`

---

## Roadmap de Execução (1 fase por vez)
1. **Fase 1 — Expansão do Banco de Dados** (`[Curador] -> [Dev] -> [Checker]`): *Concluída.* Expansão de `src/data/reagentes.json` (21 → 66 materiais) e criação de `src/data/sistemasResinas.json` (10 sistemas bicomponentes), todos com campo `fonte`.
2. **Fase 2 — Módulo: Ensaios Mecânicos (Tração e Compressão)** (`[Engenheiro] -> [Dev] -> [Checker]`): *Concluída.* Tensão/deformação (engenharia ↔ verdadeira), módulo de Young, conversão de força (`N`, `kN`, `kgf`) e geometrias de seção (circular, retangular, tubular).
3. **Fase 3 — Módulo: Dureza e Metalografia (ASTM E140 / E112)** (`[Engenheiro] -> [Dev] -> [Checker]`): *Concluída.* Dureza Vickers (`HV`) e Brinell (`HBW`) por diagonais/diâmetro, conversão aproximada entre escalas (Rockwell, Vickers, Brinell) e tamanho de grão ASTM.
4. **Fase 4 — Módulo: DRX Rápido (Lei de Bragg e Equação de Scherrer)** (`[Engenheiro] -> [Dev] -> [Checker]`): *Concluída.* Espaçamento interplanar (`d_hkl`) e tamanho médio de cristalito a partir de `2θ`, `FWHM` e comprimento de onda (`Cu Kα`, `Co Kα`, `Mo Kα` e manual).
5. **Fase 5 — Módulo: Cura e Estequiometria de Resinas** (`[Engenheiro] -> [Dev] -> [Checker]`): *Concluída (aguardando aprovação humana final).* Razão em massa ↔ razão em volume usando densidade dos componentes, fração mássica ↔ volumétrica de fibra/carga e integração com o banco de resinas da Fase 1.

---

## Histórico de Módulos e Decisões

### 5. Fase 5 — Módulo: Cura e Estequiometria de Resinas — *Concluída (Aguardando revisão humana)*
- **Decisões técnicas (`[Engenheiro]`)**:
  - Motor duplo em `calculoCuraResinas.js`: `calcularCuraResina` (`massa` ↔ `volume` ↔ `estequiometrico` via `EEW`/`AHEW`/`k`, com metas `massa_total`, `volume_total` e `massa_parte_a`) e `calcularFracaoFibraResina` (`% wt` ↔ `% vol` de fibra/carga com decomposição opcional da matriz em Parte A + B e alerta de empacotamento para `v_f > 70%`).
  - Integração direta com os 10 sistemas de `src/data/sistemasResinas.json` (`Sylgard 184` com `1,11`/`1,03 g/cm³`; `Smooth-Cast 300` tratado graciosamente no modo gravimétrico com `volumesDisponiveis: false` e alerta citando `"1 : 1"`, bloqueando `volume_total` sem `ρA`/`ρB`) e com `src/data/reagentes.json` + Modo Balança.
- **Arquivos criados / alterados**:
  - Criados: `src/utils/calculoCuraResinas.js`, `src/modules/ModuloCuraResinas.jsx`, `src/__tests__/curaResinas.test.js`.
  - Alterados: `src/utils/temaModulos.js` (tema `orange`), `src/index.css`, `src/App.jsx` (ícone `Pipette` + `onAbrirModoBalanca`), `team.md`.
- **Validação (`[Checker]`)**:
  - **Nota: 5 / 5** (`npx vitest run`: 12 arquivos / 97 testes passando, sendo 10 novos em `curaResinas.test.js`; `npm run lint`: 0 erros e 0 warnings na Fase 5; `npm run build`: OK com `ModuloCuraResinas-Ym9vl1MN.js`).

### 4. Fase 4 — Módulo: DRX Rápido (Lei de Bragg e Equação de Scherrer) — *Concluída*
- **Decisões técnicas (`[Engenheiro]`)**:
  - Catálogo `FONTES_RADIACAO_DRX` com valores NIST/Cullity para `Cu Kα₁` (`1,540598 Å`), `Cu Kα`, `Co Kα₁`, `Co Kα`, `Mo Kα₁`, `Mo Kα` e modo `Manual (λ)` em `Å` ou `nm`.
  - Lei de Bragg (`calcularBragg`) nos modos `direto` (`2θ -> d_hkl`) e `inverso` (`d_hkl -> 2θ`), cálculo do vetor de espalhamento `q`, bloqueio físico quando `n·λ/(2d) > 1` e conversão automática de `2θ` equivalente entre `Cu/Co/Mo Kα₁` (retornando `null` se difração impossível).
  - Equação de Scherrer (`calcularScherrer`) com subtração instrumental `gaussiana` ou `lorentziana` (em `graus` ou `rad`), cálculo auxiliar de `d_hkl`, e alertas para `β_inst = 0`, `D > 100 nm` e `K` fora de `0,6–2,1`.
- **Arquivos criados / alterados**:
  - Criados: `src/utils/calculoDrx.js`, `src/modules/ModuloDrx.jsx`, `src/__tests__/drx.test.js`.
  - Alterados: `src/utils/temaModulos.js` (tema `fuchsia`), `src/index.css`, `src/App.jsx` (ícone `Atom`), `team.md`.
- **Validação (`[Checker]`)**:
  - **Nota: 5 / 5** (`npx vitest run`: 11 arquivos / 87 testes passando, sendo 8 novos em `drx.test.js`; `npm run lint`: 0 erros e 0 warnings na Fase 4; `npm run build`: OK com `ModuloDrx-DV0Dt_QN.js`).

### 3. Fase 3 — Módulo: Dureza e Metalografia (ASTM E140 / E112) — *Concluída*
- **Decisões técnicas (`[Engenheiro]`)**:
  - Vickers (`ASTM E92/E384`) e Brinell (`ASTM E10`) com gravidade padrão exata `9,80665 m/s²`, alertas geométricos (`assimetria > 5%`, `d/D` fora de `0,24–0,60`, `HBW > 650`) e integração automática com a conversão ASTM E140 nas faixas válidas.
  - Conversor `ASTM E140` com pontos-âncora das Tabelas 1 (`HRC 20–68`) e 2 (`HRB 55–100`) por interpolação linear por partes (sem extrapolação), resolução determinística na zona de transição `HRB 100 / HRC 20`, estimativa de UTS (`3,45 × HBW`) e aviso empírico obrigatório para aços não austeníticos.
  - Tamanho de grão `ASTM E112` nos modos planimétrico (Jeffries, `0,064516 mm²` a `100×`) e intercepto linear (Heyn, direto ou contagem `L / (M × P)`).
- **Arquivos criados / alterados**:
  - Criados: `src/utils/calculoDurezaMetalografia.js`, `src/modules/ModuloDurezaMetalografia.jsx`, `src/__tests__/durezaMetalografia.test.js`.
  - Alterados: `src/utils/temaModulos.js` (tema `teal`), `src/index.css`, `src/App.jsx` (ícone `Microscope`), `team.md`.
- **Validação (`[Checker]`)**:
  - **Nota: 5 / 5** (`npx vitest run`: 10 arquivos / 79 testes passando, sendo 11 novos em `durezaMetalografia.test.js`; `npm run lint`: 0 erros e 0 warnings na Fase 3; `npm run build`: OK com `ModuloDurezaMetalografia-DzFA3m6r.js`).

### 2. Fase 2 — Módulo: Ensaios Mecânicos (Tração e Compressão) — *Concluída*
- **Decisões técnicas (`[Engenheiro]`)**:
  - Motor interno em SI (`N`, `m`, `m²`, `Pa`) com gravidade padrão exata ISO 80000-3 (`9,80665 m/s²`) para `kgf` e `kgf/mm²`.
  - Geometrias `circular`, `retangular` e `tubular` (com $D_{ext} > D_{int} \ge 0$ e espessura de parede $t$), tração (`ASTM E8/D638`) e compressão (`ASTM E9/D695`) com `moduloYoung* = null` quando $e = 0$ e conversor bidirecional `eng_para_verd` ↔ `verd_para_eng`.
  - Alertas físicos explícitos para módulo secante ($e > 2\%$), estricção em tração ($e > 25\%$) e embarrilamento em compressão ($e_c > 20\%$).
- **Arquivos criados / alterados**:
  - Criados: `src/utils/calculoMecanicos.js`, `src/modules/ModuloMecanicos.jsx`, `src/__tests__/mecanicos.test.js`.
  - Alterados: `src/utils/temaModulos.js` (tema `rose`), `src/index.css`, `src/App.jsx` (ícone `Gauge`), `team.md`.
- **Validação (`[Checker]`)**:
  - **Nota: 5 / 5** (`npx vitest run`: 9 arquivos / 68 testes passando, sendo 13 novos em `mecanicos.test.js`; `npm run lint`: 0 erros e 0 warnings na Fase 2; `npm run build`: OK com `ModuloMecanicos-D45JFX_e.js`).

### 1. Fase 1 — Expansão do Banco de Dados — *Concluída*
- **Decisões técnicas (`[Curador]`)**:
  - `src/data/reagentes.json` mantido com `schemaVersion: 1` e os 21 registros originais intactos, expandido para **66 materiais** (+45 curados: 17 resinas/endurecedores/termoplásticos incluindo `PVC-U`, 11 metais/ligas, 10 cerâmicas técnicas incluindo `ZnO`, 7 fibras/cargas).
  - Criado `src/data/sistemasResinas.json` (`schemaVersion: 1`, **10 sistemas bicomponentes**) com integridade referencial para `reagentes.json`, densidades da Dow corrigidas para o `Sylgard 184` (`1,11` / `1,03` / curada `1,03 g/cm³`) e `Smooth-Cast 300` modelado explicitamente com `parte_a.densidade_g_cm3: null`, `parte_b.densidade_g_cm3: null`, `razao_volumetrica_a_b: "1 : 1"`, `conversao_volume_por_densidade: false` e `observacao_densidade` orientando a Fase 5.
- **Arquivos criados / alterados**:
  - Criados: `src/data/sistemasResinas.json`, `src/__tests__/dados.test.js`.
  - Alterados: `src/data/reagentes.json`, `team.md`.
- **Validação (`[Checker]`)**:
  - **Nota: 5 / 5** (`npx vitest run`: 8 arquivos / 55 testes passando, sendo 8 novos em `dados.test.js`; `npm run lint`: 0 erros e 0 warnings nos arquivos da Fase 1; `npm run build`: OK).

### 0. Módulo Densidade por Arquimedes e Porosidade Aparente (ASTM C20 / C373) — *Concluído*
- **Escopo implementado**:
  - Padrão visual Bento baseado em `ModuloCompositos.jsx` e `ModuloMetais.jsx` (tema `violet` em `temaModulos.js`, variáveis CSS `--accent` em `index.css`).
  - Rigor de engenharia/laboratório: cálculos internos canônicos em SI (`kg`, `m³`, `kg/m³`, `K`) com suporte a unidades usuais de bancada (`g`, `mg`, `kg`, `g/cm³`, `kg/m³`, `°C`, `K`).
- **Decisões técnicas (`[Engenheiro]`)**:
  - Modelo térmico da água líquida: correlação racional de **Kell (1975)** cobrindo $0\,^\circ\text{C}$ a $100\,^\circ\text{C}$ ($273{,}15\text{ K}$ a $373{,}15\text{ K}$) com precisão $\le 3\text{ ppm}$.
  - Validações estritas de parsing (rejeita vazio, `null`, `undefined`, `NaN`, `Infinity`) e de domínio físico ($D > 0$, $S \ge 0$, $W \ge D$, $D > S$, $W > S$, $\rho_L > 0$, $\rho_{th} > 0$).
  - Casos fisicamente anômalos com $\rho_{th}$ ($\rho_b > \rho_{th}$ ou $\rho_a > \rho_{th}$) retornam `valido: true` com `alertas` explícitos em vez de mascarar/clampar dados experimentais.
- **Arquivos criados / alterados**:
  - Criados: `src/utils/calculoArquimedes.js`, `src/modules/ModuloArquimedes.jsx`, `src/__tests__/arquimedes.test.js`, `team.md`.
  - Alterados: `src/utils/temaModulos.js`, `src/index.css`, `src/App.jsx`.
- **Validação (`[Checker]`)**:
  - **Nota: 5 / 5** (aprovado na 1ª rodada e reconfirmado após ajustes tipográficos em `ModuloArquimedes.jsx`: `normal-case` em `(ρb)` e tags `<sub>` com `pr-0.5` antes de `)`).
  - `npx vitest run`: 7 arquivos de teste / 47 testes passando (`17` novos em `arquimedes.test.js`).
  - `npm run lint`: 0 erros; 0 warnings nos arquivos do módulo (2 warnings pré-existentes em `FormulaQuimica.jsx` e `ModoBalanca.jsx`).
  - `npm run build`: build Vite concluído com sucesso (`dist/assets/ModuloArquimedes-BnBhybk6.js`).

## Lições Aprendidas
- Especificar o contrato completo da API, as constantes do modelo físico (Kell 1975) e casos numéricos resolvidos na mão antes da codificação permitiu que `[Dev]` e `[Checker]` convergissem com nota `5/5` já na primeira rodada.
- Manter presets e constantes no módulo puro (`calculoArquimedes.js`) e exportar apenas o componente default em `ModuloArquimedes.jsx` evita warnings de `react/only-export-components` no `oxlint`.
- Na UI, recuar a `BarraProporcao` para o modo aparente quando $P_T < 0$ ou $P_F < 0$ preserva a exibição visual limpa sem ocultar o alerta numérico ao usuário.
- Preferir tags HTML `<sub>` com espaçamento (`pr-0.5` antes de `)`) e isolar `normal-case` em símbolos gregos/variáveis (`ρb`) dentro de rótulos `uppercase` garante legibilidade científica fiel.
- Separar catálogos de formulação bicomponente (`sistemasResinas.json`) dos reagentes individuais (`reagentes.json`) e explicitar flags como `conversao_volume_por_densidade` evita inferências perigosas quando o TDS oficial não publica densidades individuais de Parte A/B.
- Aplicar desde a concepção as regras de tipografia científica (`normal-case` em símbolos como `σ_eng`/`σ_verd` e `<sub>` com `pr-0.5` antes de `)`) eliminou retrabalho visual na Fase 2.
- Definir regra determinística explícita para a zona de sobreposição/transição empírica (`HRB 100 = 240 HV/HBW` vs `HRC 20 = 238 HV / 226 HBW` na ASTM E140) evita ambiguidade entre UI, motor de cálculo e testes automatizados.
- Calcular `equivalentesRadiacao` com retorno explícito `null` quando `n·λ/(2d) > 1` permite comparar picos entre tubos de `Cu`, `Co` e `Mo` sem induzir ângulos fisicamente impossíveis.
- Integrar o catálogo `sistemasResinas.json` diretamente na suíte `curaResinas.test.js` garante que qualquer sistema sem densidades individuais (ex.: `Smooth-Cast 300`) continue funcionando em modo gravimétrico sem quebrar a UI nem o Modo Balança.
