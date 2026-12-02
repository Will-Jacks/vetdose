import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

/**
 * Cria o cliente do Supabase usado pelos repositórios.
 *
 * Usa a chave pública (anon): o módulo clínico só lê dados, e o banco libera
 * leitura pública por RLS (RNF01). Escrita exige usuário autenticado.
 *
 * @throws {Error} na inicialização do servidor, se SUPABASE_URL ou
 *   SUPABASE_ANON_KEY não estiverem definidas; o processo termina com a
 *   mensagem, em vez de subir uma API que falharia em toda requisição.
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export function criarClienteSupabase() {
  if (!env.supabaseUrl || !env.supabaseKey)
    throw new Error('Defina SUPABASE_URL e SUPABASE_ANON_KEY em backend/.env (veja .env.example).');
  return createClient(env.supabaseUrl, env.supabaseKey, { auth: { persistSession: false } });
}
