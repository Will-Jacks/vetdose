/**
 * Normaliza um texto para comparação: minúsculas e sem acentos (RN11).
 * "Dipirona Sódica" → "dipirona sodica".
 * @param {string} texto
 * @returns {string}
 */
export const normalizar = (texto) =>
  String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
