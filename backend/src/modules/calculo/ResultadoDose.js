export const AVISO_LEGAL =
  'Ferramenta de apoio; a decisão e a responsabilidade pela prescrição são do médico veterinário.'; // RN09

/**
 * Resultado do UC03 enviado à interface.
 * - `CALCULADO`: dose, quantidade, fórmula, alertas e aviso legal (RN09, RN12);
 * - `CONFIRMACAO_PENDENTE`: há alerta que exige "Estou ciente" (RN03, RN05);
 *   a dose fica oculta até o usuário confirmar e recalcular.
 */
export class ResultadoDose {
  /**
   * @param {object} d
   * @param {'CALCULADO'|'CONFIRMACAO_PENDENTE'} d.status
   * @param {object} d.contexto  fármaco, espécie, raça, peso, apresentação, posologia
   * @param {import('../seguranca/Alerta.js').Alerta[]} d.alertas  já ordenados
   * @param {object|null} [d.dose]
   * @param {object|null} [d.quantidade]
   * @param {string[]} [d.formula]
   */
  constructor({ status, contexto, alertas, dose = null, quantidade = null, formula = [] }) {
    Object.assign(this, { status, contexto, alertas, dose, quantidade, formula });
  }

  get pendencias() {
    return this.alertas.filter((a) => a.exigeConfirmacao).map((a) => a.tipo);
  }

  toJSON() {
    return {
      status: this.status,
      ...this.contexto,
      alertas: this.alertas.map((a) => a.toJSON()),
      pendencias: this.status === 'CONFIRMACAO_PENDENTE' ? this.pendencias : [],
      dose: this.dose,
      quantidade: this.quantidade,
      formula: this.formula,
      avisoLegal: AVISO_LEGAL,
    };
  }
}
