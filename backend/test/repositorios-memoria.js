/**
 * Repositórios em memória com o mesmo contrato dos repositórios do Supabase.
 * As linhas imitam o formato devolvido pelo Supabase (snake_case + relações
 * aninhadas) e passam pelos mesmos `mapear()` de produção.
 */
import { FarmacoRepository } from '../src/modules/farmacos/farmaco.repository.js';
import { ContraindicacaoRepository } from '../src/modules/seguranca/contraindicacao.repository.js';
import { Especie } from '../src/modules/farmacos/Especie.js';

const PLUMB = "Plumb's Veterinary Drug Handbook";

export const ESPECIES = [
  { id: 1, codigo: 'CAO', nome: 'Cão', silvestre: false, peso_min_kg: '0.5', peso_max_kg: '90',
    racas: [{ id: 1, nome: 'Collie', mutacao_mdr1: true }, { id: 5, nome: 'Labrador Retriever', mutacao_mdr1: false }] },
  { id: 2, codigo: 'GATO', nome: 'Gato', silvestre: false, peso_min_kg: '0.3', peso_max_kg: '12',
    racas: [{ id: 7, nome: 'Siamês', mutacao_mdr1: false }] },
  { id: 3, codigo: 'EQUINO', nome: 'Equino', silvestre: false, peso_min_kg: '50', peso_max_kg: '1000', racas: [] },
  { id: 4, codigo: 'SILVESTRE', nome: 'Silvestre', silvestre: true, peso_min_kg: '0.005', peso_max_kg: '500', racas: [] },
];

const pos = (id, especie_id, dose_min, dose_max, extra = {}) => ({ id, especie_id, tipo: 'MG_KG', dose_min,
  dose_max, unidade: 'mg/kg', via: 'VO', frequencia: 'a cada 24 h', fonte: PLUMB, ativo: true, ...extra });
const contra = (id, especie_id, raca_id, gravidade, justificativa, racaNome = null) => ({ id, especie_id, raca_id,
  gravidade, justificativa, fonte: PLUMB, ativo: true, racas: racaNome ? { nome: racaNome } : null });
const apr = (id, forma, concentracao, unidade, fracao_minima = null, ativo = true) =>
  ({ id, forma, concentracao, unidade, fracao_minima, ativo });

export const FARMACOS = [
  { id: 1, nome: 'Meloxicam', principio_ativo: 'meloxicam', ativo: true, classes_terapeuticas: { nome: 'AINE' },
    mecanismo_acao: 'Inibidor preferencial da COX-2.', indicacoes: 'Dor e inflamação.', fonte: PLUMB,
    apresentacoes: [apr(1, 'Suspensão oral 1,5 mg/mL', '1.5', 'mg/mL'), apr(2, 'Comprimido 2 mg', '2', 'mg/un', '0.5'),
                    apr(9, 'Apresentação inativa', '5', 'mg/mL', null, false)],
    posologias: [pos(1, 1, '0.1', '0.2'), pos(2, 2, '0.05', '0.1'), pos(99, 3, '0.6', '0.6', { ativo: false })],
    contraindicacoes: [contra(1, 2, null, 'CAUTELA', 'Uso prolongado associado a lesão renal.')] },
  { id: 2, nome: 'Dipirona', principio_ativo: 'dipirona sódica', ativo: true, classes_terapeuticas: { nome: 'Analgésico' },
    mecanismo_acao: null, indicacoes: null, fonte: PLUMB,
    apresentacoes: [apr(3, 'Solução injetável 500 mg/mL', '500', 'mg/mL')],
    posologias: [pos(3, 1, '25', '25')], contraindicacoes: [] },
  { id: 4, nome: 'Fentanil', principio_ativo: 'citrato de fentanila', ativo: true, classes_terapeuticas: { nome: 'Opioide' },
    mecanismo_acao: null, indicacoes: null, fonte: PLUMB,
    apresentacoes: [apr(4, 'Solução injetável 50 mcg/mL', '50', 'mcg/mL')],
    posologias: [pos(4, 1, '0.002', '0.005', { via: 'IV', frequencia: 'bolus' }),
                 pos(5, 1, '2', '5', { tipo: 'CRI', unidade: 'mcg/kg/h' })], contraindicacoes: [] },
  { id: 5, nome: 'Ivermectina', principio_ativo: 'ivermectina', ativo: true, classes_terapeuticas: { nome: 'Antiparasitário' },
    mecanismo_acao: null, indicacoes: null, fonte: PLUMB,
    apresentacoes: [apr(5, 'Comprimido 0,068 mg', '0.068', 'mg/un', '1'), apr(8, 'Solução 1% (10 mg/mL)', '10', 'mg/mL')],
    posologias: [pos(6, 1, '0.006', '0.006')],
    contraindicacoes: [contra(2, 1, 1, 'CONTRAINDICADO', 'Mutação MDR1: risco de neurotoxicidade.', 'Collie')] },
  { id: 6, nome: 'Paracetamol', principio_ativo: 'paracetamol', ativo: true, classes_terapeuticas: { nome: 'Analgésico' },
    mecanismo_acao: null, indicacoes: null, fonte: PLUMB,
    apresentacoes: [apr(6, 'Comprimido 500 mg', '500', 'mg/un', '0.5')],
    posologias: [pos(7, 1, '10', '15')],
    contraindicacoes: [contra(3, 2, null, 'BLOQUEIO', 'Paracetamol é tóxico para gatos.')] },
  { id: 7, nome: 'Inativado', principio_ativo: 'inativado', ativo: false, classes_terapeuticas: { nome: 'AINE' },
    apresentacoes: [], posologias: [], contraindicacoes: [] },
];

/** Mesmo contrato de FarmacoRepository, lendo das listas acima. */
export class FarmacoRepositoryMemoria {
  constructor(farmacos = FARMACOS, especies = ESPECIES) {
    Object.assign(this, { linhas: farmacos, especies });
  }
  async listarAtivos() {
    return this.linhas.filter((f) => f.ativo).map((l) => FarmacoRepository.mapear(l));
  }
  async obterFicha(id) {
    const l = this.linhas.find((f) => f.id === id && f.ativo);
    return l ? FarmacoRepository.mapear(l) : null;
  }
  async listarEspecies() {
    return this.especies.map((e) => new Especie({ id: e.id, codigo: e.codigo, nome: e.nome, silvestre: e.silvestre,
      pesoMinKg: e.peso_min_kg, pesoMaxKg: e.peso_max_kg,
      racas: e.racas.map((r) => ({ id: r.id, nome: r.nome, mutacaoMdr1: r.mutacao_mdr1 })) }));
  }
  async obterEspecie(codigo) {
    return (await this.listarEspecies()).find((e) => e.codigo === codigo) ?? null;
  }
  async listarClasses() {
    return [...new Set(this.linhas.map((f) => f.classes_terapeuticas.nome))].sort();
  }
}

/** Mesmo contrato de ContraindicacaoRepository. */
export class ContraindicacaoRepositoryMemoria {
  constructor(farmacos = FARMACOS) {
    this.linhas = farmacos;
  }
  async listarAtivas(farmacoId, especieId) {
    const f = this.linhas.find((x) => x.id === farmacoId);
    return (f?.contraindicacoes ?? []).filter((c) => c.ativo && c.especie_id === especieId)
      .map(ContraindicacaoRepository.mapear);
  }
}
