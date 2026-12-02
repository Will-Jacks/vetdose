/**
 * Restrição de uso de um fármaco em uma espécie e, opcionalmente, em uma raça.
 * Espelha a tabela `contraindicacoes` (só registros ativos chegam aqui).
 */
export class Contraindicacao {
  /**
   * @param {object} dados
   * @param {number} dados.id
   * @param {number} dados.especieId
   * @param {number|null} dados.racaId  null = vale para toda a espécie
   * @param {string|null} [dados.racaNome]
   * @param {'BLOQUEIO'|'CONTRAINDICADO'|'CAUTELA'} dados.gravidade
   * @param {string} dados.justificativa
   * @param {string} dados.fonte
   */
  constructor({ id, especieId, racaId = null, racaNome = null, gravidade, justificativa, fonte }) {
    Object.assign(this, { id, especieId, racaId, racaNome, gravidade, justificativa, fonte });
  }

  /** Restrição de espécie (vale para qualquer raça)? */
  get porEspecie() {
    return this.racaId === null;
  }

  /**
   * A restrição vale para o paciente? Restrição de espécie vale sempre;
   * restrição de raça só quando a raça informada é a mesma.
   * @param {number|null} racaId
   */
  seAplicaA(racaId) {
    return this.porEspecie || this.racaId === racaId;
  }

  toJSON() {
    return { id: this.id, raca: this.racaNome, gravidade: this.gravidade,
             justificativa: this.justificativa, fonte: this.fonte };
  }
}
