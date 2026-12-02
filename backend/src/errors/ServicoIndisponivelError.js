import { AppError } from './AppError.js';

/**
 * UC02 A5 / UC03 E4 – falha de comunicação com o Supabase.
 *
 * Como é lançada: pelos repositórios, sempre que o cliente do Supabase
 * devolve `error` (rede, credencial, tabela ausente). A causa original fica em
 * `cause` para o log, mas não é enviada ao usuário.
 *
 * Como é tratada: `errorHandler` responde HTTP 503 e registra a causa no
 * console; a interface mostra "Tentar novamente" e mantém os dados digitados.
 */
export class ServicoIndisponivelError extends AppError {
  /** @param {unknown} causa erro original do Supabase */
  constructor(causa) {
    super('Não foi possível acessar a base de dados. Tente novamente.', {
      status: 503, codigo: 'SERVICO_INDISPONIVEL' });
    this.cause = causa;
  }
}
