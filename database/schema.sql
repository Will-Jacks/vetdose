-- VetDose – schema do banco (Supabase / PostgreSQL)
-- Rode no SQL Editor do Supabase antes do seed.sql.
-- As regras de negócio que podem ser garantidas pelo banco viram CHECK (RN13, RN02).

create table if not exists especies (
  id          bigint generated always as identity primary key,
  codigo      text not null unique,                 -- CAO, GATO, EQUINO, SILVESTRE
  nome        text not null,
  silvestre   boolean not null default false,       -- RN06: só silvestre aceita estimativa alométrica
  peso_min_kg numeric(10,3) not null check (peso_min_kg > 0),
  peso_max_kg numeric(10,3) not null,
  check (peso_min_kg < peso_max_kg)                 -- RN04
);

create table if not exists racas (
  id           bigint generated always as identity primary key,
  especie_id   bigint not null references especies(id),
  nome         text not null,
  mutacao_mdr1 boolean not null default false,      -- RN03
  unique (especie_id, nome)
);

create table if not exists classes_terapeuticas (
  id   bigint generated always as identity primary key,
  nome text not null unique
);

create table if not exists farmacos (
  id              bigint generated always as identity primary key,
  nome            text not null,
  principio_ativo text not null unique,             -- UC07 A4: princípio ativo não se repete
  classe_id       bigint not null references classes_terapeuticas(id),
  mecanismo_acao  text,
  indicacoes      text,
  fonte           text not null,                    -- RN13
  ativo           boolean not null default true,    -- RN14
  atualizado_por  text,                             -- RN10
  atualizado_em   timestamptz not null default now()
);

create table if not exists apresentacoes (
  id            bigint generated always as identity primary key,
  farmaco_id    bigint not null references farmacos(id),
  forma         text not null,
  concentracao  numeric(12,4) not null check (concentracao > 0),
  unidade       text not null check (unidade in ('mg/mL', 'mcg/mL', 'mg/un')),
  fracao_minima numeric(3,2) check (fracao_minima in (0.25, 0.5, 1)),   -- RN01 (só comprimidos)
  ativo         boolean not null default true,
  check ((unidade = 'mg/un') = (fracao_minima is not null))             -- comprimido exige fração
);

create table if not exists posologias (
  id         bigint generated always as identity primary key,
  farmaco_id bigint not null references farmacos(id),
  especie_id bigint not null references especies(id),
  tipo       text not null check (tipo in ('MG_KG', 'CRI')),
  dose_min   numeric(12,4) not null check (dose_min > 0),
  dose_max   numeric(12,4) not null,
  unidade    text not null,
  via        text not null,
  frequencia text not null,
  fonte      text not null,
  ativo      boolean not null default true,
  check (dose_min <= dose_max),                                          -- RN13
  check ((tipo = 'MG_KG' and unidade = 'mg/kg')
      or (tipo = 'CRI' and unidade in ('mcg/kg/h', 'mg/kg/h'))),         -- RN13: unidade compatível
  unique (farmaco_id, especie_id, tipo)                                  -- UC07 A5
);

create table if not exists contraindicacoes (
  id            bigint generated always as identity primary key,
  farmaco_id    bigint not null references farmacos(id),
  especie_id    bigint not null references especies(id),
  raca_id       bigint references racas(id),
  gravidade     text not null check (gravidade in ('BLOQUEIO', 'CONTRAINDICADO', 'CAUTELA')),
  justificativa text not null,
  fonte         text not null,
  ativo         boolean not null default true,
  check (gravidade <> 'BLOQUEIO' or raca_id is null)                     -- RN02: bloqueio só por espécie
);

create index if not exists idx_posologias_farmaco      on posologias (farmaco_id);
create index if not exists idx_contraindicacoes_farmaco on contraindicacoes (farmaco_id, especie_id);
create index if not exists idx_apresentacoes_farmaco    on apresentacoes (farmaco_id);

-- RNF01: módulo clínico é de consulta livre (leitura pública);
-- escrita só para usuários autenticados (Administrador do Guia, via Supabase Auth).
-- Projetos novos do Supabase não concedem acesso automático às tabelas criadas
-- pelo SQL Editor: sem estes GRANTs, a API devolve "permission denied".
grant usage on schema public to anon, authenticated;
grant select on especies, racas, classes_terapeuticas, farmacos, apresentacoes, posologias, contraindicacoes
  to anon, authenticated;
grant insert, update on especies, racas, classes_terapeuticas, farmacos, apresentacoes, posologias, contraindicacoes
  to authenticated;
grant usage on all sequences in schema public to authenticated;

do $$
declare t text;
begin
  foreach t in array array['especies','racas','classes_terapeuticas','farmacos',
                           'apresentacoes','posologias','contraindicacoes'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists leitura_publica on %I', t);
    execute format('create policy leitura_publica on %I for select using (true)', t);
    execute format('drop policy if exists escrita_admin on %I', t);
    execute format('create policy escrita_admin on %I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;
