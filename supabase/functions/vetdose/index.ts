/**
 * VetDose – API publicada como Supabase Edge Function (Deno).
 *
 * Reaproveita a mesma aplicação Express do backend (criarApp, services e
 * repositórios), só trocando o ponto de entrada: aqui não há servidor Node,
 * e o Supabase já fornece SUPABASE_URL e SUPABASE_ANON_KEY à função.
 *
 * URL: https://<projeto>.supabase.co/functions/v1/vetdose/api/...
 */
import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { criarApp } from '../../../backend/src/app.js';
import { FarmacoRepository } from '../../../backend/src/modules/farmacos/farmaco.repository.js';
import { ContraindicacaoRepository } from '../../../backend/src/modules/seguranca/contraindicacao.repository.js';

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
  auth: { persistSession: false },
});

const api = criarApp({
  farmacoRepository: new FarmacoRepository(supabase),
  contraindicacaoRepository: new ContraindicacaoRepository(supabase),
  origem: '*',   // o site fica em outro domínio (GitHub Pages)
});

// As requisições chegam com o prefixo do nome da função: /vetdose/api/...
const app = express();
app.use('/vetdose', api);
app.listen(8000);
