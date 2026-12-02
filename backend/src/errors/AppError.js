/**
 * Classe base de todos os erros previstos pelo VetDose.
 *
 * Motivo: separar erros esperados (regra de negócio violada, dado inválido,
 * recurso inexistente) de falhas inesperadas (bug, erro de programação).
 * Todo erro esperado herda desta classe e carrega o que a interface precisa
 * para orientar o usuário.
 *
 * Como é lançada: nunca diretamente; os services lançam uma das subclasses
 * (`throw new PesoInvalidoError(...)`) assim que detectam a violação, o que
 * interrompe o caso de uso antes de qualquer dose ser calculada.
 *
 * Como é tratada: o Express encaminha a exceção ao middleware central
 * `errorHandler`, que testa `err instanceof AppError` e responde com
 * `status` e `toJSON()`. Erros que não são AppError viram HTTP 500
 * com mensagem genérica (o detalhe técnico fica só no log do servidor).
 */
export class AppError extends Error {
  /**
   * @param {string} mensagem  texto exibido ao usuário
   * @param {object} [opcoes]
   * @param {number} [opcoes.status=400]  código HTTP da resposta
   * @param {string} [opcoes.codigo]      identificador estável para a interface
   * @param {string} [opcoes.regra]       regra de negócio violada (ex.: 'RN04')
   * @param {object} [opcoes.detalhes]    dados extras (campo inválido, alertas...)
   */
  constructor(mensagem, { status = 400, codigo = 'ERRO', regra = null, detalhes = null } = {}) {
    super(mensagem);
    this.name = this.constructor.name;
    this.status = status;
    this.codigo = codigo;
    this.regra = regra;
    this.detalhes = detalhes;
  }

  /** Corpo JSON devolvido pela API. */
  toJSON() {
    return { erro: this.codigo, mensagem: this.message, regra: this.regra, detalhes: this.detalhes };
  }
}
