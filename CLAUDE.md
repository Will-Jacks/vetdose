# VetDose – Contexto do Projeto (handoff para Claude Code)

## O que é
Protótipo **acadêmico** (sem uso comercial/clínico) da disciplina **Programação Avançada – UFRN 2026.2**.
Docente: Dr. Hertz Wilton de Castro Lins · Aluno: William Jackson Souza Simplicio.
Tema: **Calculadora de Doses e Guia Farmacológico Veterinário**.

Preferência do aluno: respostas **concisas**, em **português**.

## Entrega da III Unidade
- **Prazo:** 07/12/2026, via SIGAA. Resultado em 09/12; reposição em 14/12.
- **O que entregar:** Documento de Requisitos em **PDF** (identidade visual verde, ver abaixo) **com link para o GitHub**.
- **O documento deve conter:** Painel MVP, Estórias, Protótipos, Diagrama de Casos de Uso, **Matriz de Rastreabilidade**.
- **Implementação:** 1 aluno = **2 casos de uso**, um **independente** e um **dependente**:
  - **UC02 – Consultar Ficha do Fármaco** (independente)
  - **UC03 – Calcular Dose por Peso** (dependente: usa o fármaco consultado e inclui UC05)
- **Requisitos obrigatórios do código:**
  1. Estruturas de dados — com **JSDoc** explicando *motivo da escolha* e *papel da estrutura*.
  2. Classes (POO).
  3. Persistência (Supabase).
  4. Modularização.
  5. Tratamento de exceções — com **JSDoc** explicando *como a exceção é lançada e como é tratada*.
  6. Interface (React).

## Stack (decidida em 25/11/2026)
- **Frontend:** React + Vite (web responsivo, mobile-first, 360 px)
- **Backend:** Node.js + Express (API REST) — tudo em **JavaScript**
- **Banco:** Supabase (PostgreSQL); Supabase Auth só para o Administrador
- **Testes:** Jest
- (A versão antiga do documento usava Java + MySQL — **descartado**.)

## Decisões de escopo
- **Removido:** cálculo por superfície corporal (m²) e login como caso de uso.
- Login = **RNF01** (só painel do Administrador); módulo clínico é de consulta livre.
- O sistema **não salva histórico** de cálculos (não é prontuário).
- Espécies: Cão (0,5–90 kg), Gato (0,3–12 kg), Equino (50–1000 kg), Silvestre (0,005–500 kg).

## Casos de uso (v3)
| ID | Caso de uso | Ator | Relação | Estória |
|---|---|---|---|---|
| UC01 | Buscar Fármaco | Usuário Clínico | — | EU4 |
| UC02 | Consultar Ficha do Fármaco | Usuário Clínico | — | EU4, EU2 |
| UC03 | Calcular Dose por Peso (mg/kg) | Médico Veterinário | «include» UC05; estendido por UC06 | EU1, EU2 |
| UC04 | Calcular Infusão Contínua (CRI) | Méd. Veterinário, Aux. Anestesia | «include» UC05 | EU3, EU2 |
| UC05 | Verificar Contraindicações | — (incluído) | incluído por UC03/UC04 | EU2 |
| UC06 | Estimar Dose Alométrica | — | «extend» UC03 ("Silvestre sem posologia") | EU5 |
| UC07 | Manter Fármacos e Posologias | Administrador do Guia | — | EU6 |
| UC08 | Manter Contraindicações | Administrador do Guia | — | EU7 |

Atores: **Usuário Clínico** (abstrato) ← Médico Veterinário, Estudante, Auxiliar de Anestesia; **Administrador do Guia**. "Sistema" não é ator.

## Matriz de Rastreabilidade (v3)
| RF | Descrição | UC | Módulo | Service | Interface | Rota |
|---|---|---|---|---|---|---|
| RF01 | Buscar fármaco (nome, princípio ativo, classe) | UC01 | `farmacos` | `FarmacoService.buscar()` | `BuscaFarmaco.jsx` | `GET /api/farmacos?q=&classe=&especie=` |
| RF02 | Exibir ficha do fármaco | UC02 | `farmacos` | `FarmacoService.obterFicha()` | `FichaFarmaco.jsx` | `GET /api/farmacos/:id` |
| RF03 | Calcular dose por peso | UC03 | `calculo` | `CalculadoraService.porPeso()` | `Calculadora.jsx` | `POST /api/calculos/peso` |
| RF04 | Converter e arredondar | UC03 | `calculo` | `Arredondador.arredondar()` | `ResultadoDose.jsx` | interno |
| RF05 | Calcular CRI | UC04 | `calculo` | `CalculadoraService.cri()` | `CalculadoraCRI.jsx` | `POST /api/calculos/cri` |
| RF06 | Verificar contraindicações | UC05 | `seguranca` | `ValidadorSeguranca.verificar()` | `AlertaToxicidade.jsx` | interno |
| RF07 | Estimar dose alométrica | UC06 | `calculo` | `CalculadoraService.alometrica()` | `Calculadora.jsx` | `POST /api/calculos/alometrica` |
| RF08 | Manter fármacos/posologias | UC07 | `admin` | `AdminFarmacoService` | `AdminFarmaco.jsx` | `/api/admin/farmacos` |
| RF09 | Manter contraindicações | UC08 | `admin` | `AdminContraService` | `AdminContraindicacao.jsx` | `/api/admin/contraindicacoes` |

**Foco da implementação:** RF02 (UC02) e RF03 + RF04 + RF06 (UC03).

## Regras de negócio
- **RN01** Arredondamento: comprimido à fração mínima (¼, ½, 1); líquido a 0,05 ml se < 1 ml, senão 0,1 ml. Se mudar a dose > 10%, mostrar exata e arredondada.
- **RN02** Bloqueio por espécie (ex.: paracetamol e permetrina em gato): sem dose, sem "continuar". Cadastrado só por espécie.
- **RN03** Raça (MDR1: Collie, Pastor de Shetland, Pastor Australiano, Old English Sheepdog — ivermectina acima da dose preventiva, loperamida, doxorrubicina): CONTRAINDICADO exige "Estou ciente"; CAUTELA mostra dose com aviso. Sem raça → aviso de que restrições raciais não foram verificadas.
- **RN04** Peso numérico, > 0 e dentro da faixa da espécie; senão bloqueia.
- **RN05** Posologia preenchida com a dose mínima, editável; acima da máxima → alerta de superdosagem + confirmação; abaixo da mínima → aviso.
- **RN06** Sem posologia → bloqueia; exceção: silvestre pode usar alometria (rotulada ESTIMATIVA + confirmação).
- **RN08** CRI: bolsa e taxa de fluido > 0; volume de fármaco ≥ bolsa → bloqueia; orientar retirar da bolsa o mesmo volume.
- **RN09** Aviso legal em todo resultado: "Ferramenta de apoio; a decisão e a responsabilidade pela prescrição são do médico veterinário."
- **RN10** Só o Administrador altera a base; vale no próximo cálculo; registra autor e data.
- **RN11** Busca ignora maiúsculas/acentos, termo parcial ≥ 2 caracteres, só itens ativos.
- **RN12** Unidades sempre explícitas; conversão mcg↔mg automática; mostrar a fórmula.
- **RN13** Validações de cadastro (obrigatórios, dose mín ≤ máx, unidade compatível com o tipo).
- **RN14** Inativação lógica (sem exclusão física).

## Algoritmos
- **A1** Dose (mg) = Peso (kg) × Posologia (mg/kg). Ex.: meloxicam, cão 15 kg, 0,1 mg/kg → 1,50 mg.
- **A2** Volume (ml) = Dose ÷ Concentração (mg/ml); Comprimidos = Dose ÷ mg/comprimido (+ RN01).
- **A4 (CRI)** Taxa (ml/h) = Dose (mcg/kg/h) × Peso ÷ Conc. (mcg/ml); Fármaco na bolsa = Dose × Peso × Bolsa (ml) ÷ Taxa fluido (ml/h). Ex.: fentanil 3 mcg/kg/h, cão 20 kg, 50 mcg/ml → 1,2 ml/h; bolsa 500 ml a 40 ml/h → 12,5 h, 750 mcg (15 ml).
- **A3 (alometria)** Dose alvo = Dose ref × (Peso alvo ÷ Peso ref)^0,75 (ref padrão: cão 15 kg).

## Estrutura de pastas planejada
```
vetdose/
├── backend/src/
│   ├── config/supabase.js
│   ├── modules/
│   │   ├── farmacos/   (Farmaco.js, farmaco.repository.js, farmaco.service.js, farmaco.controller.js, farmaco.routes.js)
│   │   ├── calculo/    (Paciente.js, ResultadoDose.js, Arredondador.js, calculadora.service.js, calculo.controller.js, calculo.routes.js)
│   │   ├── seguranca/  (Contraindicacao.js, Alerta.js, ValidadorSeguranca.js)
│   │   └── admin/
│   ├── errors/ (AppError.js, PesoInvalidoError.js, PosologiaNaoCadastradaError.js, FarmacoBloqueadoError.js, errorHandler.js)
│   ├── app.js
│   └── server.js
├── frontend/src/
│   ├── services/api.js
│   ├── pages/ (BuscaFarmaco, FichaFarmaco, Calculadora, CalculadoraCRI)
│   └── components/ (AlertaToxicidade, ResultadoDose, SeletorEspecie, CardContraindicacao)
├── database/ (schema.sql, seed.sql)
└── README.md
```
Estruturas de dados sugeridas: `Map` (índice de fármacos por nome normalizado), `Set` (espécies bloqueadas por fármaco), arrays ordenados por gravidade para alertas.

## Banco (Supabase) – `database/schema.sql` (v3)
Tabelas: `especies` (silvestre, faixa de peso), `racas` (mutacao_mdr1), `classes_terapeuticas`, `farmacos` (fonte, ativo, atualizado_por/em), `apresentacoes` (concentracao, unidade mg/mL|mcg/mL|mg/un, fracao_minima), `posologias` (tipo MG_KG|CRI, dose_min/max, unidade, via, frequencia, fonte), `contraindicacoes` (gravidade BLOQUEIO|CONTRAINDICADO|CAUTELA; BLOQUEIO não pode ter raca_id). Sem tabela de histórico.

## Identidade visual do Documento de Requisitos (PDF)
Fonte Liberation Sans/Arial, A4, margens 2 cm. H1 16 pt #0F4D3A com régua #4A7C59; H2 13 pt #4A7C59; H3 11 pt #0D9488; corpo 10 pt #1E293B (nunca preto puro). Callouts: fundo #F0FDF4 com borda lateral teal 3 pt; avisos fundo #FFFBEB e âmbar #D97706 (ou coral #DC2626). Tabelas: cabeçalho #0F4D3A com texto branco bold, zebra #F8FAFC. Rodapé: "VetDose – Documento de Requisitos | Página N".

## Próximos passos
1. Criar repositório no GitHub e a estrutura de pastas.
2. Rodar `schema.sql` no SQL Editor do Supabase e criar `seed.sql` (meloxicam, dipirona, cetamina, fentanil, ivermectina, paracetamol; raças MDR1).
3. Implementar backend do UC02 e UC03 (com JSDoc de estruturas e exceções).
4. Implementar telas React (Busca → Ficha → Calculadora → Alerta).
5. Gerar o PDF v3 do Documento de Requisitos (correções + matriz + nova stack + link do GitHub).
