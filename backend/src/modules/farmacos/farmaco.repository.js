import { ServicoIndisponivelError } from '../../errors/index.js';
import { ContraindicacaoRepository } from '../seguranca/contraindicacao.repository.js';
import { Farmaco } from './Farmaco.js';
import { Apresentacao } from './Apresentacao.js';
import { Posologia } from './Posologia.js';
import { Especie } from './Especie.js';

/** Só registros ativos (RN14), na ordem de cadastro: o Supabase não garante a ordem das relações aninhadas. */
const ativos = (linhas = []) => linhas.filter((l) => l.ativo).sort((a, b) => a.id - b.id);

/**
 * Acesso às tabelas de fármacos e espécies no Supabase.
 * Todo método lança `ServicoIndisponivelError` se o Supabase devolver erro,
 * e só devolve registros ativos (RN14).
 */
export class FarmacoRepository {
  /** @param {import('@supabase/supabase-js').SupabaseClient} supabase */
  constructor(supabase) {
    this.supabase = supabase;
  }

  /** @private */
  static verificar({ data, error }) {
    if (error) throw new ServicoIndisponivelError(error);
    return data;
  }

  /**
   * Fármacos ativos com classe, espécies com posologia e contraindicações
   * (para a busca, UC01).
   * @returns {Promise<Farmaco[]>}
   */
  async listarAtivos() {
    const linhas = FarmacoRepository.verificar(await this.supabase
      .from('farmacos')
      .select(`id, nome, principio_ativo, classes_terapeuticas(nome),
               posologias(id, especie_id, tipo, dose_min, dose_max, unidade, via, frequencia, fonte, ativo),
               contraindicacoes(id, especie_id, raca_id, gravidade, justificativa, fonte, ativo)`)
      .eq('ativo', true));
    return linhas.map((l) => FarmacoRepository.mapear(l));
  }

  /**
   * Ficha completa de um fármaco ativo (UC02), ou `null` se não existir ou
   * estiver inativo.
   * @param {number} id
   * @returns {Promise<Farmaco|null>}
   */
  async obterFicha(id) {
    const linha = FarmacoRepository.verificar(await this.supabase
      .from('farmacos')
      .select(`id, nome, principio_ativo, mecanismo_acao, indicacoes, fonte, classes_terapeuticas(nome),
               apresentacoes(id, forma, concentracao, unidade, fracao_minima, ativo),
               posologias(id, especie_id, tipo, dose_min, dose_max, unidade, via, frequencia, fonte, ativo),
               contraindicacoes(id, especie_id, raca_id, gravidade, justificativa, fonte, ativo, racas(nome))`)
      .eq('id', id).eq('ativo', true).maybeSingle());
    return linha ? FarmacoRepository.mapear(linha) : null;
  }

  /** @returns {Promise<Especie[]>} espécies com suas raças, em ordem de cadastro */
  async listarEspecies() {
    const linhas = FarmacoRepository.verificar(await this.supabase
      .from('especies')
      .select('id, codigo, nome, silvestre, peso_min_kg, peso_max_kg, racas(id, nome, mutacao_mdr1)')
      .order('id'));
    return linhas.map((e) => new Especie({ id: e.id, codigo: e.codigo, nome: e.nome, silvestre: e.silvestre,
      pesoMinKg: e.peso_min_kg, pesoMaxKg: e.peso_max_kg,
      racas: (e.racas ?? []).map((r) => ({ id: r.id, nome: r.nome, mutacaoMdr1: r.mutacao_mdr1 }))
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) }));
  }

  /** @returns {Promise<string[]>} nomes das classes terapêuticas, em ordem alfabética */
  async listarClasses() {
    const linhas = FarmacoRepository.verificar(await this.supabase
      .from('classes_terapeuticas').select('nome').order('nome'));
    return linhas.map((c) => c.nome);
  }

  /** @param {string} codigo  CAO, GATO... @returns {Promise<Especie|null>} */
  async obterEspecie(codigo) {
    return (await this.listarEspecies()).find((e) => e.codigo === codigo) ?? null;
  }

  /** Converte a linha do banco (snake_case, relações aninhadas) na entidade. */
  static mapear(l) {
    return new Farmaco({
      id: l.id, nome: l.nome, principioAtivo: l.principio_ativo, classe: l.classes_terapeuticas?.nome,
      mecanismoAcao: l.mecanismo_acao, indicacoes: l.indicacoes, fonte: l.fonte,
      apresentacoes: ativos(l.apresentacoes).map((a) => new Apresentacao({ id: a.id, forma: a.forma,
        concentracao: a.concentracao, unidade: a.unidade, fracaoMinima: a.fracao_minima })),
      posologias: ativos(l.posologias).map((p) => new Posologia({ id: p.id, especieId: p.especie_id,
        tipo: p.tipo, doseMin: p.dose_min, doseMax: p.dose_max, unidade: p.unidade, via: p.via,
        frequencia: p.frequencia, fonte: p.fonte })),
      contraindicacoes: ativos(l.contraindicacoes).map(ContraindicacaoRepository.mapear),
    });
  }
}
