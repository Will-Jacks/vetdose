import { Alerta } from './Alerta.js';

/**
 * UC05 – Verificar Contraindicações (caso de uso incluído por UC03 e UC04).
 * Não tem ator próprio: é chamado pelo caso de uso base antes de qualquer dose.
 */
export class ValidadorSeguranca {
  /** @param {import('./contraindicacao.repository.js').ContraindicacaoRepository} repositorio */
  constructor(repositorio) {
    this.repositorio = repositorio;
  }

  /**
   * Cenário principal do UC05:
   * 1. recebe fármaco, espécie e raça;
   * 2-3. busca as restrições da espécie e, se houver raça, as da raça (RN02, RN03);
   * 4. ordena por gravidade; 5. devolve a lista ao caso chamador.
   * A2: sem raça, acrescenta o aviso de que as restrições raciais não foram vistas.
   *
   * @param {{ farmacoId: number, especieId: number, racaId?: number|null }} entrada
   * @returns {Promise<Alerta[]>} do mais grave para o mais leve (vazia em A1)
   */
  async verificar({ farmacoId, especieId, racaId = null }) {
    const restricoes = await this.repositorio.listarAtivas(farmacoId, especieId);
    const alertas = restricoes.filter((c) => c.seAplicaA(racaId)).map(Alerta.deContraindicacao);
    if (racaId === null) alertas.push(Alerta.racaNaoInformada());
    return Alerta.ordenar(alertas);
  }

  /** A3 – existe BLOQUEIO? Então o caso chamador deve parar. */
  static temBloqueio(alertas) {
    return alertas.some((a) => a.gravidade === 'BLOQUEIO');
  }

  /**
   * Espécies em que o fármaco está bloqueado.
   *
   * Estrutura: `Set` de ids de espécie.
   * Motivo da escolha: só importa SE a espécie está bloqueada, não quantas vezes;
   * o Set descarta repetições e responde `has()` em O(1).
   * Papel: a ficha (UC02 A4) consulta o Set para cada aba de espécie e
   * desabilita "Calcular dose" sem percorrer de novo as contraindicações.
   *
   * @param {import('./Contraindicacao.js').Contraindicacao[]} contraindicacoes
   * @returns {Set<number>}
   */
  static especiesBloqueadas(contraindicacoes) {
    return new Set(contraindicacoes.filter((c) => c.gravidade === 'BLOQUEIO').map((c) => c.especieId));
  }
}
