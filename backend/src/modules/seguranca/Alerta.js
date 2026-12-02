/**
 * Prioridade de cada gravidade: quanto menor, mais grave e mais acima na tela.
 *
 * Estrutura: `Map` gravidade → posição.
 * Motivo da escolha: consulta em O(1) durante a ordenação e, ao contrário de um
 * objeto literal, não herda chaves de `Object.prototype`; uma gravidade
 * desconhecida devolve `undefined` e é tratada como a menos grave.
 * Papel: única fonte da ordem BLOQUEIO → CONTRAINDICADO → CAUTELA → AVISO
 * usada pela API e pela interface (RN02, RN03).
 * @type {Map<string, number>}
 */
export const PRIORIDADE = new Map([
  ['BLOQUEIO', 0],
  ['CONTRAINDICADO', 1],
  ['CAUTELA', 2],
  ['AVISO', 3],
]);

/**
 * Alerta exibido ao usuário antes de qualquer dose (UC05, RN02, RN03, RN05).
 */
export class Alerta {
  /**
   * @param {object} dados
   * @param {'BLOQUEIO'|'CONTRAINDICADO'|'CAUTELA'|'AVISO'} dados.gravidade
   * @param {string} dados.tipo  TOXICIDADE_ESPECIE, RESTRICAO_RACA, RACA_NAO_INFORMADA,
   *                             SUPERDOSAGEM, SUBDOSAGEM, QUANTIDADE_ABAIXO_DO_MINIMO
   * @param {string} dados.mensagem
   * @param {string|null} [dados.fonte]
   * @param {boolean} [dados.exigeConfirmacao]  "Estou ciente" obrigatório (RN03, RN05)
   */
  constructor({ gravidade, tipo, mensagem, fonte = null, exigeConfirmacao = false }) {
    Object.assign(this, { gravidade, tipo, mensagem, fonte, exigeConfirmacao });
  }

  /** @param {import('./Contraindicacao.js').Contraindicacao} c */
  static deContraindicacao(c) {
    return new Alerta({
      gravidade: c.gravidade,
      tipo: c.porEspecie ? 'TOXICIDADE_ESPECIE' : 'RESTRICAO_RACA',
      mensagem: c.racaNome ? `${c.racaNome}: ${c.justificativa}` : c.justificativa,
      fonte: c.fonte,
      exigeConfirmacao: c.gravidade === 'CONTRAINDICADO',
    });
  }

  /** UC05 A2 / RN03 – raça não informada. */
  static racaNaoInformada() {
    return new Alerta({ gravidade: 'AVISO', tipo: 'RACA_NAO_INFORMADA',
      mensagem: 'Raça não informada: as restrições raciais (ex.: MDR1) não foram verificadas.' });
  }

  /** RN05 – posologia acima da máxima. */
  static superdosagem(usada, maxima, unidade) {
    return new Alerta({ gravidade: 'CAUTELA', tipo: 'SUPERDOSAGEM', exigeConfirmacao: true,
      mensagem: `Superdosagem: ${usada} ${unidade} está acima da máxima de referência (${maxima} ${unidade}).` });
  }

  /** RN05 – posologia abaixo da mínima. */
  static subdosagem(usada, minima, unidade) {
    return new Alerta({ gravidade: 'AVISO', tipo: 'SUBDOSAGEM',
      mensagem: `Subdosagem: ${usada} ${unidade} está abaixo da mínima de referência (${minima} ${unidade}).` });
  }

  /** RN01 – quantidade menor que a menor unidade mensurável da apresentação. */
  static quantidadeAbaixoDoMinimo(exata, passo, unidade) {
    return new Alerta({ gravidade: 'CAUTELA', tipo: 'QUANTIDADE_ABAIXO_DO_MINIMO',
      mensagem: `A quantidade (${exata} ${unidade}) é menor que a menor unidade mensurável (${passo} ${unidade}). ` +
        'Use uma apresentação mais diluída ou de menor concentração.' });
  }

  get prioridade() {
    return PRIORIDADE.get(this.gravidade) ?? PRIORIDADE.size;
  }

  /**
   * Devolve uma NOVA lista ordenada do mais grave para o mais leve.
   * Array.prototype.sort é estável: alertas de mesma gravidade mantêm a ordem
   * em que foram gerados (espécie antes de raça).
   * @param {Alerta[]} alertas
   * @returns {Alerta[]}
   */
  static ordenar(alertas) {
    return [...alertas].sort((a, b) => a.prioridade - b.prioridade);
  }

  toJSON() {
    return { gravidade: this.gravidade, tipo: this.tipo, mensagem: this.mensagem,
             fonte: this.fonte, exigeConfirmacao: this.exigeConfirmacao };
  }
}
