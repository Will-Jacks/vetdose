/**
 * Cliente da API do VetDose. Única camada do frontend que conhece URLs e HTTP.
 */
const BASE = import.meta.env.VITE_API_URL ?? '/api';

/**
 * Erro devolvido pela API (ou falha de rede), com os mesmos campos do
 * AppError do backend: `codigo`, `regra` e `detalhes` (ex.: campo inválido,
 * alertas de bloqueio). As telas decidem o que mostrar a partir do `codigo`.
 */
export class ApiError extends Error {
  constructor(mensagem, { status = 0, codigo = 'REDE', regra = null, detalhes = null } = {}) {
    super(mensagem);
    Object.assign(this, { status, codigo, regra, detalhes });
  }
}

async function requisitar(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      ...opcoes,
      headers: { 'Content-Type': 'application/json', ...opcoes.headers },
    });
  } catch {
    throw new ApiError('Sem conexão com o servidor. Verifique a rede e tente novamente.');
  }
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok)
    throw new ApiError(corpo?.mensagem ?? 'Erro inesperado.', {
      status: resposta.status, codigo: corpo?.erro, regra: corpo?.regra, detalhes: corpo?.detalhes });
  return corpo;
}

export const api = {
  /** UC01 */
  buscarFarmacos: ({ q = '', classe = '', especie = '' }) =>
    requisitar(`/farmacos?${new URLSearchParams({ q, classe, especie })}`),
  /** UC02 */
  obterFicha: (id) => requisitar(`/farmacos/${encodeURIComponent(id)}`),
  /** UC03 */
  calcularPorPeso: (dados) => requisitar('/calculos/peso', { method: 'POST', body: JSON.stringify(dados) }),
  listarEspecies: () => requisitar('/especies'),
  listarClasses: () => requisitar('/classes'),
};
