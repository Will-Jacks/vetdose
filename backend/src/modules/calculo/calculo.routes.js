import { Router } from 'express';
import { criarCalculoController } from './calculo.controller.js';

/**
 * POST /api/calculos/peso   UC03 / RF03, RF04, RF06
 * @param {import('./calculadora.service.js').CalculadoraService} service
 */
export function calculoRoutes(service) {
  const c = criarCalculoController(service);
  const router = Router();
  router.post('/calculos/peso', c.porPeso);
  return router;
}
