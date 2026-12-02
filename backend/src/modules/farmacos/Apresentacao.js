import { paraDecimal } from '../../shared/decimal.js';

/** Forma comercial do fármaco: líquido (mg/mL ou mcg/mL) ou comprimido (mg/un). */
export class Apresentacao {
  /**
   * @param {object} d
   * @param {number} d.id
   * @param {string} d.forma
   * @param {string|number} d.concentracao
   * @param {'mg/mL'|'mcg/mL'|'mg/un'} d.unidade
   * @param {string|number|null} d.fracaoMinima  ¼, ½ ou 1 (só comprimidos)
   */
  constructor({ id, forma, concentracao, unidade, fracaoMinima = null }) {
    Object.assign(this, { id, forma, unidade });
    this.concentracao = paraDecimal(concentracao);
    this.fracaoMinima = paraDecimal(fracaoMinima);
  }

  get ehComprimido() {
    return this.unidade === 'mg/un';
  }

  /**
   * Concentração em mg por mL ou por comprimido. RN12: mcg/mL é convertido
   * automaticamente (1 mg = 1000 mcg) para a conta ficar na mesma unidade da dose.
   */
  get concentracaoMg() {
    return this.unidade === 'mcg/mL' ? this.concentracao.div(1000) : this.concentracao;
  }

  toJSON() {
    return { id: this.id, forma: this.forma, concentracao: this.concentracao.toString(),
             unidade: this.unidade, fracaoMinima: this.fracaoMinima?.toString() ?? null };
  }
}
