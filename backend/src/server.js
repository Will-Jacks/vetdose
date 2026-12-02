import { env } from './config/env.js';
import { criarClienteSupabase } from './config/supabase.js';
import { criarApp } from './app.js';
import { FarmacoRepository } from './modules/farmacos/farmaco.repository.js';
import { ContraindicacaoRepository } from './modules/seguranca/contraindicacao.repository.js';

const supabase = criarClienteSupabase();
const app = criarApp({
  farmacoRepository: new FarmacoRepository(supabase),
  contraindicacaoRepository: new ContraindicacaoRepository(supabase),
  origem: env.origemFrontend,
  frontend: env.pastaFrontend,
});

app.listen(env.porta, () => console.log(`VetDose em http://localhost:${env.porta} (API em /api)`));
