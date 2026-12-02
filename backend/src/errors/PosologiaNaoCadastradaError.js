import { AppError } from './AppError.js';

/**
 * UC03 E2 / RN06 – não há posologia em mg/kg ativa para o fármaco na espécie.
 *
 * Como é lançada: por `CalculadoraService.porPeso()` logo após buscar a
 * posologia no repositório e receber `null`. Para espécie silvestre o erro
 * leva `permiteEstimativa: true`, que é o ponto de extensão do UC06.
 *
 * Como é tratada: `errorHandler` responde HTTP 422; a tela exibe
 * "Sem posologia cadastrada" e, se `permiteEstimativa`, sinaliza que só a
 * estimativa alométrica (UC06) seria possível.
 */
export class PosologiaNaoCadastradaError extends AppError {
  /**
   * @param {string} farmaco  nome do fármaco
   * @param {{ nome: string, silvestre: boolean }} especie
   */
  constructor(farmaco, especie) {
    super(`Sem posologia em mg/kg cadastrada para ${farmaco} em ${especie.nome}.`, {
      status: 422, codigo: 'POSOLOGIA_NAO_CADASTRADA', regra: 'RN06',
      detalhes: { permiteEstimativa: especie.silvestre },
    });
  }
}
