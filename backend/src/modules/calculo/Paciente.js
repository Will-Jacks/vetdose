import { PesoInvalidoError } from '../../errors/index.js';
import { br, paraDecimal } from '../../shared/decimal.js';

/**
 * Paciente do cálculo: espécie, raça opcional e peso.
 * Não é persistido (o VetDose não guarda histórico); existe só durante o cálculo.
 */
export class Paciente {
  /**
   * Valida o peso no construtor (RN04): um Paciente com peso inválido nunca
   * chega a existir, então nenhum algoritmo de dose precisa revalidar.
   *
   * @param {object} d
   * @param {import('../farmacos/Especie.js').Especie} d.especie
   * @param {unknown} d.peso  valor digitado (string ou número; aceita vírgula)
   * @param {{ id: number, nome: string, mutacaoMdr1: boolean }|null} [d.raca]
   * @throws {PesoInvalidoError} peso vazio, não numérico, ≤ 0 ou fora da faixa
   *   da espécie. Tratada pelo errorHandler (HTTP 422, campo "peso").
   */
  constructor({ especie, peso, raca = null }) {
    const faixa = { especie: especie.nome, min: especie.pesoMinKg.toString(), max: especie.pesoMaxKg.toString() };
    const kg = paraDecimal(peso);
    if (kg === null) throw new PesoInvalidoError('Informe o peso em kg (apenas números).', faixa);
    if (kg.lte(0)) throw new PesoInvalidoError('O peso deve ser maior que zero.', faixa);
    if (kg.lt(especie.pesoMinKg) || kg.gt(especie.pesoMaxKg))
      throw new PesoInvalidoError(
        `Peso fora da faixa aceita para ${especie.nome}: ${br(especie.pesoMinKg)} a ${br(especie.pesoMaxKg)} kg.`, faixa);
    this.especie = especie;
    this.raca = raca;
    this.pesoKg = kg;
  }
}
