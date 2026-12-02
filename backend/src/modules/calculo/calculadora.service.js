import {
  DadosInvalidosError, FarmacoBloqueadoError, FarmacoIndisponivelError, PosologiaNaoCadastradaError,
} from '../../errors/index.js';
import { br, paraDecimal } from '../../shared/decimal.js';
import { lerId } from '../farmacos/farmaco.service.js';
import { Alerta } from '../seguranca/Alerta.js';
import { ValidadorSeguranca } from '../seguranca/ValidadorSeguranca.js';
import { Arredondador } from './Arredondador.js';
import { Paciente } from './Paciente.js';
import { ResultadoDose } from './ResultadoDose.js';

/**
 * Motor de cálculo de doses. Nesta entrega: UC03 – Calcular Dose por Peso,
 * que inclui UC05 (ValidadorSeguranca) antes de qualquer dose.
 */
export class CalculadoraService {
  /**
   * @param {import('../farmacos/farmaco.repository.js').FarmacoRepository} farmacos
   * @param {ValidadorSeguranca} validador
   */
  constructor(farmacos, validador) {
    this.farmacos = farmacos;
    this.validador = validador;
  }

  /** A1 – Dose (mg) = Peso (kg) × Posologia (mg/kg). */
  static dosePorPeso(pesoKg, posologiaMgKg) {
    return pesoKg.mul(posologiaMgKg);
  }

  /**
   * A2 – Volume (mL) = Dose ÷ Concentração (mg/mL);
   *      Comprimidos = Dose ÷ mg por comprimido.
   * @param {import('decimal.js').default} doseMg
   * @param {import('../farmacos/Apresentacao.js').Apresentacao} apresentacao
   */
  static converter(doseMg, apresentacao) {
    return doseMg.div(apresentacao.concentracaoMg);
  }

  /**
   * UC03 – Calcular Dose por Peso (mg/kg).
   *
   * Fluxo (doc. de requisitos, seção 2.2):
   *  1. valida o peso pela faixa da espécie ............ RN04 → PesoInvalidoError
   *  2. executa UC05 e para em caso de BLOQUEIO ......... RN02 → FarmacoBloqueadoError
   *  3. busca a posologia MG_KG da espécie .............. RN06 → PosologiaNaoCadastradaError
   *  4. compara a posologia usada com a faixa ........... RN05 (super/subdosagem)
   *  5. sem "Estou ciente" para CONTRAINDICADO ou
   *     superdosagem, devolve CONFIRMACAO_PENDENTE ...... RN03, RN05
   *  6. calcula a dose (A1), converte (A2) e arredonda .. RN01 (se arredondaria
   *     para zero, mostra só a exata e alerta)
   *  7. devolve dose, quantidade, fórmula, alertas e aviso legal (RN09, RN12)
   *
   * O UC05 roda antes da busca da posologia: um fármaco tóxico para a espécie
   * (ex.: paracetamol em gato) costuma nem ter posologia cadastrada, e o usuário
   * precisa ver o BLOQUEIO, não "sem posologia" (segurança em primeiro lugar).
   * As exceções interrompem o fluxo no ponto em que a regra é violada, antes de
   * qualquer dose ser calculada; o errorHandler central as converte em resposta.
   *
   * @param {object} entrada  corpo de POST /api/calculos/peso
   * @param {number} entrada.farmacoId
   * @param {string} entrada.especie        CAO, GATO, EQUINO, SILVESTRE
   * @param {number|null} [entrada.racaId]
   * @param {string|number} entrada.peso    kg
   * @param {number} entrada.apresentacaoId
   * @param {string|number} [entrada.posologia]  mg/kg; padrão = dose mínima (RN05)
   * @param {boolean} [entrada.ciente]      "Estou ciente" marcado
   * @returns {Promise<ResultadoDose>}
   */
  async porPeso(entrada = {}) {
    const farmacoId = lerId(entrada.farmacoId);
    const apresentacaoId = Number(entrada.apresentacaoId);
    if (!Number.isInteger(apresentacaoId) || apresentacaoId <= 0)
      throw new DadosInvalidosError('Escolha a apresentação.', 'apresentacaoId');

    const [farmaco, especie] = await Promise.all([
      this.farmacos.obterFicha(farmacoId),
      entrada.especie ? this.farmacos.obterEspecie(String(entrada.especie)) : null,
    ]);
    if (!farmaco) throw new FarmacoIndisponivelError();
    if (!especie) throw new DadosInvalidosError('Escolha uma espécie válida.', 'especie');

    const racaId = entrada.racaId === undefined || entrada.racaId === null || entrada.racaId === ''
      ? null : Number(entrada.racaId);
    if (racaId !== null && !especie.possuiRaca(racaId))
      throw new DadosInvalidosError(`A raça informada não pertence à espécie ${especie.nome}.`, 'racaId');
    const raca = especie.racas.find((r) => r.id === racaId) ?? null;

    // 1. RN04
    const paciente = new Paciente({ especie, peso: entrada.peso, raca });

    // 2. UC05 «include»
    let alertas = await this.validador.verificar({ farmacoId, especieId: especie.id, racaId });
    if (ValidadorSeguranca.temBloqueio(alertas)) throw new FarmacoBloqueadoError(alertas);

    // 3. RN06 (silvestre: ponto de extensão do UC06, sinalizado no erro)
    const posologia = farmaco.posologiasDa(especie.id).find((p) => p.tipo === 'MG_KG');
    if (!posologia) throw new PosologiaNaoCadastradaError(farmaco.nome, especie);

    const apresentacao = farmaco.apresentacao(apresentacaoId);
    if (!apresentacao) throw new DadosInvalidosError('Apresentação inválida para este fármaco.', 'apresentacaoId');

    // 4. RN05
    const usada = entrada.posologia === undefined || entrada.posologia === ''
      ? posologia.doseMin : paraDecimal(entrada.posologia);
    if (usada === null || usada.lte(0))
      throw new DadosInvalidosError('A posologia deve ser um número maior que zero.', 'posologia');
    const faixa = posologia.classificar(usada);
    if (faixa === 'ACIMA') alertas.push(Alerta.superdosagem(br(usada), br(posologia.doseMax), posologia.unidade));
    if (faixa === 'ABAIXO') alertas.push(Alerta.subdosagem(br(usada), br(posologia.doseMin), posologia.unidade));
    alertas = Alerta.ordenar(alertas);

    const contexto = {
      farmaco: { id: farmaco.id, nome: farmaco.nome, classe: farmaco.classe },
      especie: especie.codigo,
      raca: raca?.nome ?? null,
      pesoKg: paciente.pesoKg.toString(),
      apresentacao: apresentacao.toJSON(),
      posologia: { usada: usada.toString(), doseMin: posologia.doseMin.toString(),
                   doseMax: posologia.doseMax.toString(), unidade: posologia.unidade, faixa },
      via: posologia.via,
      frequencia: posologia.frequencia,
      fonte: posologia.fonte,
    };

    // 5. RN03 / RN05
    if (alertas.some((a) => a.exigeConfirmacao) && entrada.ciente !== true)
      return new ResultadoDose({ status: 'CONFIRMACAO_PENDENTE', contexto, alertas });

    // 6. A1, A2, RN01
    const doseMg = CalculadoraService.dosePorPeso(paciente.pesoKg, usada);
    const exata = CalculadoraService.converter(doseMg, apresentacao);
    const q = Arredondador.arredondar(exata, apresentacao);
    const unidade = apresentacao.ehComprimido ? 'comprimido(s)' : 'mL';

    // 7. RN12 – fórmula com unidades explícitas
    const formula = [`Dose = ${br(paciente.pesoKg)} kg × ${br(usada)} mg/kg = ${br(doseMg, 2)} mg`];
    if (apresentacao.unidade === 'mcg/mL')
      formula.push(`Concentração = ${br(apresentacao.concentracao)} mcg/mL ÷ 1000 = ${br(apresentacao.concentracaoMg)} mg/mL`);
    formula.push(apresentacao.ehComprimido
      ? `Comprimidos = ${br(doseMg, 2)} mg ÷ ${br(apresentacao.concentracao)} mg/un = ${br(q.exata, 3)}`
      : `Volume = ${br(doseMg, 2)} mg ÷ ${br(apresentacao.concentracaoMg)} mg/mL = ${br(q.exata, 3)} mL`);
    if (q.abaixoDoMinimo) {
      formula.push(`Sem arredondamento: abaixo do passo mínimo de ${br(q.passo)} ${unidade}`);
      alertas = Alerta.ordenar([...alertas, Alerta.quantidadeAbaixoDoMinimo(br(q.exata, 3), br(q.passo), unidade)]);
    } else {
      formula.push(`Arredondado a ${br(q.arredondada, 2)} ${unidade} (passo ${br(q.passo)})`);
    }

    return new ResultadoDose({
      status: 'CALCULADO',
      contexto,
      alertas,
      dose: { mg: doseMg.toFixed(2) },
      quantidade: { exata: q.exata.toFixed(3), arredondada: q.abaixoDoMinimo ? null : q.arredondada.toFixed(2), unidade,
                    desvioPercentual: q.desvio.mul(100).toFixed(1),
                    alteraMaisDe10: q.alteraMaisDe10 && !q.abaixoDoMinimo, abaixoDoMinimo: q.abaixoDoMinimo },
      formula,
    });
  }
}
