import { AppError } from './AppError.js';

/**
 * Requisição malformada: campo obrigatório ausente, id não numérico, espécie
 * inexistente, raça de outra espécie, apresentação de outro fármaco etc.
 *
 * Como é lançada: pelos controllers (validação de formato) e pelos services
 * (validação de consistência entre entidades).
 *
 * Como é tratada: `errorHandler` responde HTTP 400 com `detalhes.campo`;
 * a interface destaca o campo indicado.
 */
export class DadosInvalidosError extends AppError {
  /**
   * @param {string} mensagem
   * @param {string} [campo]
   */
  constructor(mensagem, campo = null) {
    super(mensagem, { status: 400, codigo: 'DADOS_INVALIDOS', detalhes: campo ? { campo } : null });
  }
}
