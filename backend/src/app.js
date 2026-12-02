import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { errorHandler } from './errors/index.js';
import { FarmacoService } from './modules/farmacos/farmaco.service.js';
import { farmacoRoutes } from './modules/farmacos/farmaco.routes.js';
import { ValidadorSeguranca } from './modules/seguranca/ValidadorSeguranca.js';
import { CalculadoraService } from './modules/calculo/calculadora.service.js';
import { calculoRoutes } from './modules/calculo/calculo.routes.js';

/**
 * Monta a aplicação Express com os repositórios recebidos (injeção de
 * dependência): o servidor passa os repositórios do Supabase e os testes
 * passam repositórios em memória, sem tocar no banco.
 *
 * @param {object} deps
 * @param {import('./modules/farmacos/farmaco.repository.js').FarmacoRepository} deps.farmacoRepository
 * @param {import('./modules/seguranca/contraindicacao.repository.js').ContraindicacaoRepository} deps.contraindicacaoRepository
 * @param {string} [deps.origem]  origem permitida no CORS
 * @param {string|null} [deps.frontend]  pasta do build do React (frontend/dist). Em
 *   produção a mesma aplicação serve a API em /api e a interface no resto do site.
 */
export function criarApp({ farmacoRepository, contraindicacaoRepository, origem = '*', frontend = null }) {
  const farmacoService = new FarmacoService(farmacoRepository);
  const calculadora = new CalculadoraService(farmacoRepository, new ValidadorSeguranca(contraindicacaoRepository));

  const app = express();
  app.use(cors({ origin: origem }));
  app.use(express.json());
  app.get('/api/saude', (req, res) => res.json({ ok: true }));
  app.use('/api', farmacoRoutes(farmacoService));
  app.use('/api', calculoRoutes(calculadora));
  app.use('/api', (req, res) => res.status(404).json({ erro: 'ROTA_INEXISTENTE', mensagem: 'Rota não encontrada.' }));
  app.use(errorHandler);

  if (frontend && fs.existsSync(path.join(frontend, 'index.html'))) {
    app.use(express.static(frontend, { maxAge: '1h', index: 'index.html' }));
    // A interface usa rotas por hash (#/farmaco/1): qualquer outro caminho devolve o index.
    app.get('*', (req, res) => res.sendFile(path.join(frontend, 'index.html')));
  }
  return app;
}
