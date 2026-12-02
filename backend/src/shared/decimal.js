import Decimal from 'decimal.js';

/**
 * Decimal.js no lugar de `number` em todo cálculo de dose.
 *
 * Motivo: `0.1 * 3` em ponto flutuante dá 0.30000000000000004; numa dose isso
 * vira arredondamento errado. Decimal representa os valores em base 10, como
 * na conta feita à mão, e arredonda com regra explícita (meio para cima).
 */
Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export { Decimal };

/**
 * Converte entrada do usuário ou do banco em Decimal; devolve `null` se não for
 * um número finito. Aceita vírgula decimal ("15,5").
 * @param {unknown} valor
 * @returns {Decimal|null}
 */
export function paraDecimal(valor) {
  if (valor === null || valor === undefined || valor === '') return null;
  try {
    const d = new Decimal(typeof valor === 'string' ? valor.trim().replace(',', '.') : valor);
    return d.isFinite() ? d : null;
  } catch {
    return null;
  }
}

/** Formata com casas fixas, sem zeros à esquerda perdidos ("1.50"). */
export const fixo = (d, casas) => d.toFixed(casas);

/** Formata sem zeros finais desnecessários ("0.10" → "0.1"). */
export const enxuto = (d) => d.toDecimalPlaces(4).toString();

/** Formato brasileiro para textos de fórmula: 1.5 → "1,50" (com `casas`). */
export const br = (d, casas) => (casas === undefined ? enxuto(d) : d.toFixed(casas)).replace('.', ',');
