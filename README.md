# VetDose

Calculadora de doses e guia farmacológico veterinário.
Projeto da disciplina **Programação Avançada – UFRN 2026.2** (Dr. Hertz Wilton de Castro Lins).
Aluno: William Jackson Souza Simplicio.

🌐 **Em produção:** https://vetdose-one.vercel.app (API: `https://lnxyxyifobitxujgtqyq.supabase.co/functions/v1/vetdose/api`)

📄 **Documento de Requisitos (III Unidade):** [`docs/VetDose_Documento_de_Requisitos_v3.1.pdf`](docs/VetDose_Documento_de_Requisitos_v3.1.pdf)

> Protótipo acadêmico, sem uso clínico real. As posologias do seed são exemplos e devem ser
> conferidas na literatura de referência (ex.: Plumb's Veterinary Drug Handbook).

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React + Vite (mobile-first, a partir de 360 px) |
| Backend | Node.js + Express (API REST, JavaScript) |
| Banco | Supabase (PostgreSQL) |
| Testes | Jest + Supertest |
| CI | GitHub Actions (testes do backend, lint e build do frontend) |

## Casos de uso implementados (III Unidade)

- **UC02 – Consultar Ficha do Fármaco** (independente)
- **UC03 – Calcular Dose por Peso** (dependente: parte do fármaco consultado e inclui o **UC05 – Verificar Contraindicações**)

Também há a busca (UC01) como porta de entrada da ficha. UC04, UC06, UC07 e UC08 ficam para versões futuras.

## Estrutura

```
vetdose/
├── database/            schema.sql e seed.sql (Supabase)
├── backend/
│   ├── src/
│   │   ├── config/      env.js, supabase.js
│   │   ├── errors/      AppError e subclasses, errorHandler central
│   │   ├── shared/      decimal.js (precisão), texto.js (normalização)
│   │   ├── modules/
│   │   │   ├── farmacos/   Farmaco, Apresentacao, Posologia, Especie, repository, service, controller, routes
│   │   │   ├── calculo/    Paciente, Arredondador, ResultadoDose, calculadora.service, controller, routes
│   │   │   ├── seguranca/  Contraindicacao, Alerta, ValidadorSeguranca, repository
│   │   │   └── admin/      (fora do escopo desta entrega)
│   │   ├── app.js       monta o Express com injeção de dependência
│   │   └── server.js    liga os repositórios do Supabase
│   └── test/            testes Jest com repositórios em memória
└── frontend/src/
    ├── services/api.js
    ├── pages/           BuscaFarmaco, FichaFarmaco, Calculadora
    └── components/      AlertaToxicidade, ResultadoDose, SeletorEspecie, CardContraindicacao
```

## Como rodar

Requisitos: Node.js 20 ou superior e uma conta no [Supabase](https://supabase.com).

### 1. Banco (Supabase)

1. Crie um projeto no Supabase.
2. No **SQL Editor**, rode `database/schema.sql` e depois `database/seed.sql`.
3. Em **Project Settings → API**, copie a *Project URL* e a chave *anon public*.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # no Windows: copy .env.example .env
```

Preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` no `.env` e rode:

```bash
npm run dev
```

A API sobe em `http://localhost:3001/api`.

### 3. Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`. O Vite encaminha `/api` para o backend.

### Testes

```bash
cd backend
npm test
```

Os testes não precisam do Supabase: usam repositórios em memória com o mesmo contrato dos repositórios reais.

## Deploy em produção

Publicado sem servidor próprio:

- **API:** Supabase Edge Function `vetdose` ([`supabase/functions/vetdose`](supabase/functions/vetdose)), que reaproveita o mesmo código do backend. Para publicar de novo: `SUPABASE_ACCESS_TOKEN=sbp_... ./scripts/deploy-edge-function.sh` (token em supabase.com/dashboard/account/tokens).
- **Interface:** Vercel, projeto `vetdose` (pasta `frontend/`, framework Vite). O build usa `frontend/.env.production`, que aponta para a API. Para publicar de novo: `npx vercel deploy --prod` dentro de `frontend/`, ou conecte o repositório no painel da Vercel para publicar a cada push.

### Alternativa: Render

O projeto sobe como **um único serviço web**: o Express serve a API em `/api` e o build do React no resto do site. A configuração está em [`render.yaml`](render.yaml).

1. Crie uma conta em [render.com](https://render.com) entrando com o GitHub.
2. **New → Blueprint** e escolha o repositório `vetdose`.
3. Informe `SUPABASE_URL` e `SUPABASE_ANON_KEY` quando o Render pedir.
4. Clique em **Apply**. O build leva alguns minutos; a URL fica no formato `https://vetdose.onrender.com`.

No plano gratuito, o serviço "dorme" após 15 minutos sem acesso; a primeira visita depois disso demora cerca de 1 minuto. Abra o link antes de apresentar.

Para testar o modo de produção localmente:

```bash
npm run build --prefix frontend
```

```bash
node backend/src/server.js
```

e abra `http://localhost:3001`.

## API

| Método | Rota | Caso de uso |
|---|---|---|
| GET | `/api/farmacos?q=&classe=&especie=` | UC01 – Buscar Fármaco |
| GET | `/api/farmacos/:id` | UC02 – Consultar Ficha |
| POST | `/api/calculos/peso` | UC03 – Calcular Dose por Peso (inclui UC05) |
| GET | `/api/especies`, `/api/classes` | apoio aos seletores |

Exemplo de cálculo (meloxicam, cão de 15 kg, suspensão de 1,5 mg/mL):

```json
POST /api/calculos/peso
{ "farmacoId": 1, "especie": "CAO", "racaId": null, "peso": "15", "apresentacaoId": 1 }
```

Resposta: dose **1,50 mg**, volume **1,00 mL**, fórmula, alertas e aviso legal.

## Matriz de rastreabilidade (implementado)

| RF | UC | Módulo | Classe / Service | Interface | Rota | Testes |
|---|---|---|---|---|---|---|
| RF02 Exibir ficha | UC02 | `farmacos` | `Farmaco`, `Posologia`, `Apresentacao` · `FarmacoService.obterFicha()` | `FichaFarmaco.jsx` | `GET /api/farmacos/:id` | `api.test.js` › UC02 |
| RF03 Calcular dose por peso | UC03 | `calculo` | `Paciente`, `ResultadoDose` · `CalculadoraService.porPeso()` | `Calculadora.jsx` | `POST /api/calculos/peso` | `api.test.js` › UC03 |
| RF04 Converter e arredondar | UC03 | `calculo` | `Arredondador.arredondar()` | `ResultadoDose.jsx` | interno ao RF03 | `unidades.test.js` › RN01 |
| RF06 Verificar contraindicações | UC05 | `seguranca` | `Contraindicacao`, `Alerta` · `ValidadorSeguranca.verificar()` | `AlertaToxicidade.jsx` | interno ao RF03 | `api.test.js` › UC03 |

## Requisitos da disciplina no código

| Requisito | Onde |
|---|---|
| Estruturas de dados | `Map` como índice de fármacos por nome normalizado (`FarmacoService.indexar`); `Set` de espécies bloqueadas (`ValidadorSeguranca.especiesBloqueadas`); `Map` de prioridade e lista de alertas ordenada por gravidade (`Alerta.js`). JSDoc com motivo e papel de cada uma. |
| Classes | Entidades e services dos módulos `farmacos`, `calculo` e `seguranca`. |
| Persistência | Supabase, acessado só pelos `*.repository.js`. |
| Modularização | Backend em `config`, `errors`, `shared` e `modules/*`; frontend em `services`, `pages` e `components`. |
| Tratamento de exceções | `AppError` e subclasses (`PesoInvalidoError`, `PosologiaNaoCadastradaError`, `FarmacoBloqueadoError`, `FarmacoIndisponivelError`, `DadosInvalidosError`, `ServicoIndisponivelError`), tratadas no `errorHandler` central. JSDoc com como cada uma é lançada e tratada. |
| Interface | React: Busca → Ficha → Calculadora → Alertas. |
