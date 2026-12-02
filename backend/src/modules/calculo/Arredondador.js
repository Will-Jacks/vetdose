import { Decimal } from '../../shared/decimal.js';

const DEZ_POR_CENTO = new Decimal('0.10');

/**
 * RF04 / RN01 – arredonda a quantidade para a menor unidade comercializável.
 *  - comprimido: múltiplo da fração mínima cadastrada (¼, ½ ou 1);
 *  - líquido: múltiplo de 0,05 mL se < 1 mL; de 0,1 mL nos demais casos.
 * Se o arredondamento mudar a dose em mais de 10%, sinaliza para a interface
 * mostrar a quantidade exata e a arredondada.
 */
export class Arredondador {
  /**
   * Passo de arredondamento da apresentação.
   * @param {import('decimal.js').default} quantidade
   * @param {import('../farmacos/Apresentacao.js').Apresentacao} apresentacao
   */
  static passo(quantidade, apresentacao) {
    if (apresentacao.ehComprimido) return apresentacao.fracaoMinima;
    return quantidade.lt(1) ? new Decimal('0.05') : new Decimal('0.1');
  }

  /**
   * @param {import('decimal.js').default} exata  mL ou nº de comprimidos
   * @param {import('../farmacos/Apresentacao.js').Apresentacao} apresentacao
   * @returns {{ exata: Decimal, arredondada: Decimal, passo: Decimal,
   *             desvio: Decimal, alteraMaisDe10: boolean, abaixoDoMinimo: boolean }}
   *   `desvio` é a variação relativa (0,25 = 25%).
   *   `abaixoDoMinimo`: a quantidade é menor que meio passo e arredondaria para
   *   zero (ex.: 0,015 mL com passo de 0,05 mL). Nesse caso não há quantidade
   *   arredondada segura; a interface mostra só a exata, com alerta.
   */
  static arredondar(exata, apresentacao) {
    const passo = Arredondador.passo(exata, apresentacao);
    const arredondada = exata.div(passo).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).mul(passo);
    const desvio = exata.isZero() ? new Decimal(0) : arredondada.minus(exata).abs().div(exata);
    const abaixoDoMinimo = exata.gt(0) && arredondada.isZero();
    return { exata, arredondada, passo, desvio, alteraMaisDe10: desvio.gt(DEZ_POR_CENTO), abaixoDoMinimo };
  }
}
