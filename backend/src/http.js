/**
 * Adapta um handler `async` ao Express 4: a promessa rejeitada é repassada
 * a `next(err)` e cai no `errorHandler` central, então os controllers não
 * precisam de try/catch.
 *
 * @param {(req: import('express').Request) => Promise<unknown>} handler
 * @returns {import('express').RequestHandler}
 */
export const rota = (handler) => (req, res, next) =>
  handler(req).then((corpo) => res.json(corpo)).catch(next);
