import { paraDecimal } from '../../shared/decimal.js';

/** Espécie atendida (Cão, Gato, Equino, Silvestre) com a faixa de peso aceita (RN04). */
export class Especie {
  /**
   * @param {object} d
   * @param {number} d.id
   * @param {string} d.codigo
   * @param {string} d.nome
   * @param {boolean} d.silvestre
   * @param {string|number} d.pesoMinKg
   * @param {string|number} d.pesoMaxKg
   * @param {{ id: number, nome: string, mutacaoMdr1: boolean }[]} [d.racas]
   */
  constructor({ id, codigo, nome, silvestre, pesoMinKg, pesoMaxKg, racas = [] }) {
    Object.assign(this, { id, codigo, nome, silvestre, racas });
    this.pesoMinKg = paraDecimal(pesoMinKg);
    this.pesoMaxKg = paraDecimal(pesoMaxKg);
  }

  /** @param {number|null} racaId */
  possuiRaca(racaId) {
    return this.racas.some((r) => r.id === racaId);
  }

  toJSON() {
    return { id: this.id, codigo: this.codigo, nome: this.nome, silvestre: this.silvestre,
             pesoMinKg: this.pesoMinKg.toString(), pesoMaxKg: this.pesoMaxKg.toString(), racas: this.racas };
  }
}
