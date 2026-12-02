import { Router } from 'express';
import { criarFarmacoController } from './farmaco.controller.js';

/**
 * Rotas do guia farmacológico.
 * GET /api/farmacos?q=&classe=&especie=   UC01 / RF01
 * GET /api/farmacos/:id                    UC02 / RF02
 * GET /api/especies, /api/classes          apoio aos seletores e atalhos
 * @param {import('./farmaco.service.js').FarmacoService} service
 */
export function farmacoRoutes(service) {
  const c = criarFarmacoController(service);
  const router = Router();
  router.get('/farmacos', c.buscar);
  router.get('/farmacos/:id', c.ficha);
  router.get('/especies', c.especies);
  router.get('/classes', c.classes);
  return router;
}
