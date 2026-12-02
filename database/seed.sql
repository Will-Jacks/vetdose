-- VetDose – dados de exemplo (protótipo acadêmico; conferir no Plumb's antes de qualquer uso real).
-- Rode depois do schema.sql. Usa chaves naturais (nomes) em vez de ids fixos.

insert into especies (codigo, nome, silvestre, peso_min_kg, peso_max_kg) values
  ('CAO',       'Cão',       false, 0.5,   90),
  ('GATO',      'Gato',      false, 0.3,   12),
  ('EQUINO',    'Equino',    false, 50,    1000),
  ('SILVESTRE', 'Silvestre', true,  0.005, 500)
on conflict (codigo) do nothing;

insert into racas (especie_id, nome, mutacao_mdr1)
select e.id, r.nome, r.mdr1
from (values
  ('CAO', 'Collie', true), ('CAO', 'Pastor de Shetland', true), ('CAO', 'Pastor Australiano', true),
  ('CAO', 'Old English Sheepdog', true), ('CAO', 'Labrador Retriever', false), ('CAO', 'Poodle', false),
  ('GATO', 'Siamês', false), ('GATO', 'Persa', false),
  ('EQUINO', 'Quarto de Milha', false), ('EQUINO', 'Mangalarga Marchador', false)
) as r(esp, nome, mdr1)
join especies e on e.codigo = r.esp
on conflict (especie_id, nome) do nothing;

insert into classes_terapeuticas (nome) values
  ('AINE'), ('Analgésico'), ('Anestésico'), ('Opioide'), ('Antiparasitário')
on conflict (nome) do nothing;

insert into farmacos (nome, principio_ativo, classe_id, mecanismo_acao, indicacoes, fonte, atualizado_por)
select f.nome, f.pa, c.id, f.mec, f.ind, 'Plumb''s Veterinary Drug Handbook', 'seed'
from (values
  ('Meloxicam',   'meloxicam',   'AINE',
   'Inibidor preferencial da COX-2.',
   'Dor e inflamação musculoesquelética e pós-operatória.'),
  ('Dipirona',    'dipirona sódica', 'Analgésico',
   'Inibição central da síntese de prostaglandinas; analgésico e antipirético.',
   'Dor aguda e febre.'),
  ('Cetamina',    'cloridrato de cetamina', 'Anestésico',
   'Antagonista dos receptores NMDA; anestesia dissociativa.',
   'Indução anestésica e contenção química.'),
  ('Fentanil',    'citrato de fentanila', 'Opioide',
   'Agonista opioide μ de curta duração.',
   'Analgesia intraoperatória e dor intensa (bolus ou infusão contínua).'),
  ('Ivermectina', 'ivermectina', 'Antiparasitário',
   'Agonista de canais de cloreto glutamato-dependentes em invertebrados.',
   'Prevenção de dirofilariose e controle de endo e ectoparasitas.'),
  ('Paracetamol', 'paracetamol', 'Analgésico',
   'Inibição central da COX; analgésico e antipirético.',
   'Analgesia em cães. Tóxico para gatos.')
) as f(nome, pa, classe, mec, ind)
join classes_terapeuticas c on c.nome = f.classe
on conflict (principio_ativo) do nothing;

insert into apresentacoes (farmaco_id, forma, concentracao, unidade, fracao_minima)
select f.id, a.forma, a.conc, a.un, a.fracao
from (values
  ('Meloxicam',   'Suspensão oral 1,5 mg/mL',       1.5,   'mg/mL',  null),
  ('Meloxicam',   'Comprimido 2 mg',                2,     'mg/un',  0.5),
  ('Dipirona',    'Solução injetável 500 mg/mL',    500,   'mg/mL',  null),
  ('Dipirona',    'Comprimido 500 mg',              500,   'mg/un',  0.5),
  ('Cetamina',    'Solução injetável 100 mg/mL',    100,   'mg/mL',  null),
  ('Fentanil',    'Solução injetável 50 mcg/mL',    50,    'mcg/mL', null),
  ('Ivermectina', 'Solução injetável 1% (10 mg/mL)', 10,   'mg/mL',  null),
  ('Ivermectina', 'Comprimido 0,068 mg',            0.068, 'mg/un',  1),
  ('Paracetamol', 'Comprimido 500 mg',              500,   'mg/un',  0.5),
  ('Paracetamol', 'Solução oral 200 mg/mL',         200,   'mg/mL',  null)
) as a(farmaco, forma, conc, un, fracao)
join farmacos f on f.nome = a.farmaco
where not exists (select 1 from apresentacoes x where x.farmaco_id = f.id and x.forma = a.forma);

insert into posologias (farmaco_id, especie_id, tipo, dose_min, dose_max, unidade, via, frequencia, fonte)
select f.id, e.id, p.tipo, p.dmin, p.dmax, p.un, p.via, p.freq, 'Plumb''s Veterinary Drug Handbook'
from (values
  ('Meloxicam',   'CAO',    'MG_KG', 0.1,   0.2,   'mg/kg',    'VO',      'a cada 24 h'),
  ('Meloxicam',   'GATO',   'MG_KG', 0.05,  0.1,   'mg/kg',    'VO',      'a cada 24 h'),
  ('Meloxicam',   'EQUINO', 'MG_KG', 0.6,   0.6,   'mg/kg',    'VO/IV',   'a cada 24 h'),
  ('Dipirona',    'CAO',    'MG_KG', 25,    25,    'mg/kg',    'IV/VO',   'a cada 8 h'),
  ('Dipirona',    'GATO',   'MG_KG', 12.5,  25,    'mg/kg',    'IV',      'a cada 24 h'),
  ('Dipirona',    'EQUINO', 'MG_KG', 22,    22,    'mg/kg',    'IV',      'a cada 12 h'),
  ('Cetamina',    'CAO',    'MG_KG', 5,     10,    'mg/kg',    'IV/IM',   'dose única (indução)'),
  ('Cetamina',    'GATO',   'MG_KG', 5,     10,    'mg/kg',    'IM',      'dose única (indução)'),
  ('Cetamina',    'EQUINO', 'MG_KG', 2.2,   2.2,   'mg/kg',    'IV',      'dose única (indução)'),
  ('Fentanil',    'CAO',    'MG_KG', 0.002, 0.005, 'mg/kg',    'IV',      'bolus'),
  ('Fentanil',    'CAO',    'CRI',   2,     5,     'mcg/kg/h', 'IV',      'infusão contínua'),
  ('Ivermectina', 'CAO',    'MG_KG', 0.006, 0.006, 'mg/kg',    'VO',      'a cada 30 dias (preventiva)'),
  ('Ivermectina', 'EQUINO', 'MG_KG', 0.2,   0.2,   'mg/kg',    'VO',      'dose única'),
  ('Paracetamol', 'CAO',    'MG_KG', 10,    15,    'mg/kg',    'VO',      'a cada 8–12 h')
) as p(farmaco, esp, tipo, dmin, dmax, un, via, freq)
join farmacos f on f.nome = p.farmaco
join especies e on e.codigo = p.esp
on conflict (farmaco_id, especie_id, tipo) do nothing;

insert into contraindicacoes (farmaco_id, especie_id, raca_id, gravidade, justificativa, fonte)
select f.id, e.id, r.id, c.grav, c.just, 'Plumb''s Veterinary Drug Handbook'
from (values
  ('Paracetamol', 'GATO', null, 'BLOQUEIO',
   'Paracetamol é tóxico para gatos: deficiência de glicuronidação (UGT1A6) causa metemoglobinemia e lesão hepática.'),
  ('Meloxicam', 'GATO', null, 'CAUTELA',
   'Uso prolongado associado a lesão renal; usar a menor dose eficaz.'),
  ('Dipirona', 'GATO', null, 'CAUTELA',
   'Metabolização lenta; risco de discrasias sanguíneas em uso repetido.'),
  ('Ivermectina', 'CAO', 'Collie', 'CONTRAINDICADO',
   'Mutação MDR1 (ABCB1): risco de neurotoxicidade acima da dose preventiva.'),
  ('Ivermectina', 'CAO', 'Pastor de Shetland', 'CONTRAINDICADO',
   'Mutação MDR1 (ABCB1): risco de neurotoxicidade acima da dose preventiva.'),
  ('Ivermectina', 'CAO', 'Pastor Australiano', 'CONTRAINDICADO',
   'Mutação MDR1 (ABCB1): risco de neurotoxicidade acima da dose preventiva.'),
  ('Ivermectina', 'CAO', 'Old English Sheepdog', 'CONTRAINDICADO',
   'Mutação MDR1 (ABCB1): risco de neurotoxicidade acima da dose preventiva.')
) as c(farmaco, esp, raca, grav, just)
join farmacos f on f.nome = c.farmaco
join especies e on e.codigo = c.esp
left join racas r on r.especie_id = e.id and r.nome = c.raca
where not exists (
  select 1 from contraindicacoes x
  where x.farmaco_id = f.id and x.especie_id = e.id and x.raca_id is not distinct from r.id);
