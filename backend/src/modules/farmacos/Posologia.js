import { paraDecimal } from '../../shared/decimal.js';

/** Faixa de dose de referência de um fármaco para uma espécie (RN05). */
export class Posologia {
  /**
   * @param {object} d
   * @param {number} d.id
   * @param {number} d.especieId
   * @param {'MG_KG'|'CRI'} d.tipo
   * @param {string|number} d.doseMin
   * @param {string|number} d.doseMax
   * @param {string} d.unidade
   * @param {string} d.via
   * @param {string} d.frequencia
   * @param {string} d.fonte
   */
  constructor({ id, especieId, tipo, doseMin, doseMax, unidade, via, frequencia, fonte }) {
    Object.assign(this, { id, especieId, tipo, unidade, via, frequencia, fonte });
    this.doseMin = paraDecimal(doseMin);
    this.doseMax = paraDecimal(doseMax);
  }

  /**
   * RN05 – onde a posologia usada cai em relação à faixa.
   * @param {import('decimal.js').default} dose
   * @returns {'ABAIXO'|'DENTRO'|'ACIMA'}
   */
  classificar(dose) {
    if (dose.lt(this.doseMin)) return 'ABAIXO';
    if (dose.gt(this.doseMax)) return 'ACIMA';
    return 'DENTRO';
  }

  toJSON() {
    return { id: this.id, tipo: this.tipo, doseMin: this.doseMin.toString(), doseMax: this.doseMax.toString(),
             unidade: this.unidade, via: this.via, frequencia: this.frequencia, fonte: this.fonte };
  }
}
