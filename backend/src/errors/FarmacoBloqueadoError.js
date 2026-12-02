import { AppError } from './AppError.js';

/**
 * UC03 E3 / RN02 – o fármaco é tóxico para a espécie (gravidade BLOQUEIO).
 *
 * Como é lançada: por `CalculadoraService.porPeso()` quando a lista devolvida
 * por `ValidadorSeguranca.verificar()` (UC05) contém um alerta de BLOQUEIO.
 * O lançamento acontece ANTES do cálculo, então nenhuma dose existe para vazar.
 *
 * Como é tratada: `errorHandler` responde HTTP 422 com os alertas em
 * `detalhes.alertas`; a tela mostra o componente AlertaToxicidade em modo
 * "Bloqueio total", sem área de dose e sem botão de continuar (Tela 4).
 */
export class FarmacoBloqueadoError extends AppError {
  /** @param {import('../modules/seguranca/Alerta.js').Alerta[]} alertas */
  constructor(alertas) {
    const bloqueio = alertas.find((a) => a.gravidade === 'BLOQUEIO');
    super(bloqueio?.mensagem ?? 'Fármaco bloqueado para a espécie.', {
      status: 422, codigo: 'FARMACO_BLOQUEADO', regra: 'RN02',
      detalhes: { alertas: alertas.map((a) => a.toJSON()) },
    });
  }
}
