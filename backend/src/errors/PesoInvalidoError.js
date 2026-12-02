import { AppError } from './AppError.js';

/**
 * UC03 E1 / RN04 – peso vazio, não numérico, ≤ 0 ou fora da faixa da espécie.
 *
 * Como é lançada: pelo construtor de `Paciente` (módulo calculo), que valida o
 * peso assim que o paciente é montado. Como o objeto nunca chega a existir com
 * peso inválido, nenhum cálculo posterior precisa revalidar o valor.
 *
 * Como é tratada: `errorHandler` responde HTTP 422 com `detalhes.campo = 'peso'`
 * e a faixa aceita; a tela Calculadora marca o campo peso com a mensagem e
 * mantém os demais dados digitados.
 */
export class PesoInvalidoError extends AppError {
  /**
   * @param {string} mensagem
   * @param {{ min: string, max: string, especie: string }} faixa
   */
  constructor(mensagem, faixa) {
    super(mensagem, { status: 422, codigo: 'PESO_INVALIDO', regra: 'RN04',
      detalhes: { campo: 'peso', ...faixa } });
  }
}
