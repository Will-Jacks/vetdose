import { ServicoIndisponivelError } from '../../errors/index.js';
import { Contraindicacao } from './Contraindicacao.js';

/** Acesso à tabela `contraindicacoes` no Supabase. */
export class ContraindicacaoRepository {
  /** @param {import('@supabase/supabase-js').SupabaseClient} supabase */
  constructor(supabase) {
    this.supabase = supabase;
  }

  /**
   * Contraindicações ATIVAS do fármaco para a espécie (todas as raças).
   * @param {number} farmacoId
   * @param {number} especieId
   * @returns {Promise<Contraindicacao[]>}
   * @throws {ServicoIndisponivelError} se o Supabase devolver erro
   */
  async listarAtivas(farmacoId, especieId) {
    const { data, error } = await this.supabase
      .from('contraindicacoes')
      .select('id, especie_id, raca_id, gravidade, justificativa, fonte, racas(nome)')
      .eq('farmaco_id', farmacoId).eq('especie_id', especieId).eq('ativo', true);
    if (error) throw new ServicoIndisponivelError(error);
    return data.map(ContraindicacaoRepository.mapear);
  }

  /** Converte uma linha do banco (snake_case) na entidade. */
  static mapear(l) {
    return new Contraindicacao({ id: l.id, especieId: l.especie_id, racaId: l.raca_id,
      racaNome: l.racas?.nome ?? null, gravidade: l.gravidade, justificativa: l.justificativa, fonte: l.fonte });
  }
}
