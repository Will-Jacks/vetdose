import { AppError } from './AppError.js';

/**
 * Middleware central de erros do Express (último `app.use`).
 *
 * Todo erro lançado em controller, service ou repositório chega aqui, porque
 * os controllers são `async` e o Express 4 recebe as rejeições por meio do
 * wrapper `rota()` (ver `http.js`). Assim nenhuma rota precisa de try/catch.
 *
 * - `AppError` (e subclasses): resposta com o status e o JSON do próprio erro.
 * - JSON malformado no corpo (`SyntaxError` do body-parser): HTTP 400.
 * - Qualquer outro erro: HTTP 500 genérico; o detalhe vai só para o log.
 *
 * @type {import('express').ErrorRequestHandler}
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    if (err.cause) console.error(`[${err.codigo}]`, err.cause);
    return res.status(err.status).json(err.toJSON());
  }
  if (err?.type === 'entity.parse.failed')
    return res.status(400).json({ erro: 'JSON_INVALIDO', mensagem: 'Corpo da requisição não é um JSON válido.' });
  console.error(err);
  return res.status(500).json({ erro: 'ERRO_INTERNO', mensagem: 'Erro interno do servidor.' });
}
