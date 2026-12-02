import { rota } from '../../http.js';

/**
 * Camada HTTP do módulo calculo. Erros sobem para o errorHandler central.
 * @param {import('./calculadora.service.js').CalculadoraService} service
 */
export const criarCalculoController = (service) => ({
  porPeso: rota(async (req) => (await service.porPeso(req.body ?? {})).toJSON()),
});
