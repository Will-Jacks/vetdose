import { normalizar } from '../../shared/texto.js';

/** Fármaco do guia, com seus dados de ficha (UC02). */
export class Farmaco {
  /**
   * @param {object} d
   * @param {number} d.id
   * @param {string} d.nome
   * @param {string} d.principioAtivo
   * @param {string} d.classe
   * @param {string|null} [d.mecanismoAcao]
   * @param {string|null} [d.indicacoes]
   * @param {string} [d.fonte]
   * @param {import('./Apresentacao.js').Apresentacao[]} [d.apresentacoes]
   * @param {import('./Posologia.js').Posologia[]} [d.posologias]
   * @param {import('../seguranca/Contraindicacao.js').Contraindicacao[]} [d.contraindicacoes]
   */
  constructor({ id, nome, principioAtivo, classe, mecanismoAcao = null, indicacoes = null, fonte = null,
                apresentacoes = [], posologias = [], contraindicacoes = [] }) {
    Object.assign(this, { id, nome, principioAtivo, classe, mecanismoAcao, indicacoes, fonte,
                          apresentacoes, posologias, contraindicacoes });
  }

  /** Chave de busca: nome e princípio ativo sem acento e em minúsculas (RN11). */
  get chaveBusca() {
    return normalizar(`${this.nome} ${this.principioAtivo}`);
  }

  /** @param {number} especieId */
  posologiasDa(especieId) {
    return this.posologias.filter((p) => p.especieId === especieId);
  }

  /** @param {number} especieId */
  contraindicacoesDa(especieId) {
    return this.contraindicacoes.filter((c) => c.especieId === especieId);
  }

  /** @param {number} id */
  apresentacao(id) {
    return this.apresentacoes.find((a) => a.id === id) ?? null;
  }
}
