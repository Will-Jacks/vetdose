import { AppError } from './AppError.js';

/**
 * UC02 A1 / RN14 – fármaco inexistente ou inativado (ex.: link antigo).
 *
 * Como é lançada: por `FarmacoService.obterFicha()` e por
 * `CalculadoraService.porPeso()` quando o repositório não encontra o fármaco
 * ativo com o id pedido.
 *
 * Como é tratada: `errorHandler` responde HTTP 404; a interface informa que o
 * fármaco não está disponível e volta para a busca.
 */
export class FarmacoIndisponivelError extends AppError {
  constructor() {
    super('Fármaco não disponível.', { status: 404, codigo: 'FARMACO_INDISPONIVEL', regra: 'RN14' });
  }
}
