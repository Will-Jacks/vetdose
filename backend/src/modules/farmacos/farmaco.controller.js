import { rota } from '../../http.js';

/**
 * Camada HTTP do módulo farmacos: só traduz a requisição para o service.
 * Erros sobem para o errorHandler central (sem try/catch aqui).
 * @param {import('./farmaco.service.js').FarmacoService} service
 */
export const criarFarmacoController = (service) => ({
  buscar: rota((req) => service.buscar({ q: req.query.q, classe: req.query.classe, especie: req.query.especie })),
  ficha: rota((req) => service.obterFicha(req.params.id)),
  especies: rota(() => service.listarEspecies()),
  classes: rota(() => service.listarClasses()),
});
