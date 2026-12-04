<div align="center">

<img src="docs/banner.png" alt="LabCalc — Calculadoras de bancada para Engenharia de Materiais" width="100%">

[![Versão](docs/badges/badge-versao.svg)](https://github.com/Tech-Thiago/labcalc/releases)
[![Status](docs/badges/badge-status.svg)](https://labcalc-bancada.web.app/)
[![Plataforma](docs/badges/badge-plataforma.svg)](https://labcalc-bancada.web.app/)
[![Licença](docs/badges/badge-licenca.svg)](#-licença)

</div>

---

## 📖 O que é

O **LabCalc** é uma aplicação web com um conjunto de calculadoras científicas para o dia a dia de laboratório de Engenharia de Materiais. Em vez de refazer as mesmas contas de formulação, conversão de unidades e caracterização toda vez, você escolhe o módulo, informa os dados do ensaio e recebe o resultado já com as conversões, alertas físicos e normas de referência aplicadas.

> [!TIP]
> Todo o banco de materiais usado nas calculadoras tem **fonte declarada** (norma ASTM/ISO, Callister, ASM Handbook, CRC Handbook ou datasheet técnico) — nenhum valor é inventado.

🔗 **Acesse em [labcalc-bancada.web.app](https://labcalc-bancada.web.app/)**

<br>

<img src="docs/screenshot.png" alt="Módulo de Compósitos e Blendas no LabCalc" width="100%">

</div>

---

## ✨ Módulos disponíveis

| | |
|---|---|
| 🧱 **Compósitos e Blendas** | Conversão % massa ↔ % volume e densidade teórica |
| 💧 **Polímeros e Resinas** | Formulação em phr, EEW / AHEW e cargas |
| 🔥 **Síntese Cerâmica** | Estequiometria de precursores e dopagem |
| ⚗️ **Soluções e Diluições** | Sólidos, líquidos P.A. e diluição $C_1V_1$ |
| 🖥️ **Metais e Ligas** | Conversão % atômica ↔ % massa e rendimento de fusão |
| 💉 **Cura e Resinas** | Razão massa ↔ volume, fração de fibra/carga e banco de resinas bicomponentes |
| ⚖️ **Arquimedes e Porosidade** | Densidade aparente, absorção e porosidade (**ASTM C20 / C373**) |
| 📏 **Ensaios Mecânicos** | Tração, compressão, tensão verdadeira e módulo de Young |
| 🔬 **Dureza e Metalografia** | Vickers, Brinell, conversão **ASTM E140** e tamanho de grão **ASTM E112** |
| ⚛️ **DRX Rápido** | Lei de Bragg ($d_{hkl}$) e Equação de Scherrer (tamanho de cristalito) |

---

## 🚀 Como usar

```
1. Acesse labcalc-bancada.web.app
2. Escolha o módulo que corresponde ao seu ensaio ou formulação
3. Preencha os campos com os dados de bancada (nas unidades que você já usa)
4. Veja o resultado, as conversões e os alertas físicos relevantes
5. Troque de módulo a qualquer momento pelo menu lateral
```

<details>
<summary>📂 Quer saber de onde vêm os valores do banco de materiais?</summary>
<br>

Cada material em `src/data/reagentes.json` e `src/data/sistemasResinas.json` traz o campo `fonte`, com a referência exata (norma, handbook ou datasheet) usada para aquele valor.
</details>

---

## 🛠️ Tecnologia

Construído em **React 19** e **Vite**, com **Tailwind CSS** para a interface e ícones da **lucide-react**. Aplicação **100% client-side**, hospedada no **Firebase Hosting** — sem backend, sem banco de dados e sem autenticação.

Suíte de testes automatizada com **Vitest**, cobrindo o banco de dados, o motor de cálculo de cada módulo e as validações físicas de entrada.

---

## 🤝 Contribuindo

Sugestões, relatos de bugs e pull requests são bem-vindos! Abra uma [issue](https://github.com/Tech-Thiago/labcalc/issues) contando o que encontrou ou o que gostaria de ver.

## 📄 Licença

Este projeto está sob uma licença de uso pessoal. Veja o arquivo [LICENSE.md](LICENSE.md) para os termos completos.

---

<div align="center">

<br>

<img src="docs/icone.png" width="26" align="absmiddle" alt="ícone LabCalc"> **Feito por [Tech-Thiago](https://github.com/Tech-Thiago)**

Se este projeto te ajudou, deixe uma ⭐

</div>
