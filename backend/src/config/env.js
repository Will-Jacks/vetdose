import 'dotenv/config';
import { fileURLToPath } from 'node:url';

/**
 * Configuração lida do ambiente (arquivo backend/.env, fora do Git).
 * Ver backend/.env.example.
 */
export const env = {
  porta: Number(process.env.PORT || 3001),
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_ANON_KEY,
  origemFrontend: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  /** Build do frontend servido pela própria API em produção (npm run build em frontend/). */
  pastaFrontend: process.env.FRONTEND_DIST
    || fileURLToPath(new URL('../../../frontend/dist', import.meta.url)),
};
