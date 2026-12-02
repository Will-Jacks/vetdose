import { DadosInvalidosError, FarmacoIndisponivelError } from '../../errors/index.js';
import { normalizar } from '../../shared/texto.js';
import { PRIORIDADE } from '../seguranca/Alerta.js';
import { ValidadorSeguranca } from '../seguranca/ValidadorSeguranca.js';

export const SEM_CONTRAINDICACAO = 'Nenhuma contraindicação cadastrada; consulte a literatura.';  // RN09

/** Converte o parâmetro de rota em id inteiro positivo. */
export function lerId(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw new DadosInvalidosError('Identificador de fármaco inválido.', 'id');
  return id;
}

/** Regras do guia farmacológico: busca (UC01) e ficha (UC02). */
export class FarmacoService {
  /** @param {import('./farmaco.repository.js').FarmacoRepository} repositorio */
  constructor(repositorio) {
    this.repositorio = repositorio;
  }

  /**
   * Índice de fármacos por nome normalizado.
   *
   * Estrutura: `Map<string, Farmaco>`, com duas chaves por fármaco: o nome
   * comercial e o princípio ativo, ambos sem acento e em minúsculas.
   * Motivo da escolha: o termo digitado com frequência é o nome completo
   * ("dipirona"); o Map responde esse caso em O(1) com `get()`, sem percorrer a
   * base. Para termo parcial, as chaves já normalizadas são percorridas uma
   * única vez, sem normalizar cada fármaco de novo a cada comparação.
   * Papel: ponto de entrada da busca (RN11) – tudo que a busca encontra sai daqui.
   *
   * @param {import('./Farmaco.js').Farmaco[]} farmacos
   * @returns {Map<string, import('./Farmaco.js').Farmaco>}
   */
  static indexar(farmacos) {
    const indice = new Map();
    for (const f of farmacos) {
      indice.set(normalizar(f.nome), f);
      indice.set(normalizar(f.principioAtivo), f);
    }
    return indice;
  }

  /**
   * Procura no índice: correspondência exata em O(1); senão, termo parcial.
   * O resultado é um `Set` porque o mesmo fármaco pode casar pelas duas chaves
   * (nome e princípio ativo) e deve aparecer uma vez só.
   * @param {Map<string, import('./Farmaco.js').Farmaco>} indice
   * @param {string} termo já normalizado
   * @returns {Set<import('./Farmaco.js').Farmaco>}
   */
  static procurar(indice, termo) {
    if (!termo) return new Set(indice.values());
    const exato = indice.get(termo);
    if (exato) return new Set([exato]);
    const achados = new Set();
    for (const [chave, farmaco] of indice) if (chave.includes(termo)) achados.add(farmaco);
    return achados;
  }

  /**
   * UC01 – Buscar Fármaco (RN11): ignora maiúsculas e acentos, aceita termo
   * parcial (mínimo 2 letras), filtra por classe e espécie, só ativos.
   *
   * @param {{ q?: string, classe?: string, especie?: string }} filtros
   * @throws {DadosInvalidosError} termo com menos de 2 letras sem filtro de classe (UC01 A1)
   */
  async buscar({ q = '', classe = '', especie = '' } = {}) {
    const termo = normalizar(q);
    if (termo.length < 2 && !(termo.length === 0 && classe))
      throw new DadosInvalidosError('Digite ao menos 2 letras.', 'q');

    const [farmacos, especies] = await Promise.all([this.repositorio.listarAtivos(),
                                                     this.repositorio.listarEspecies()]);
    const filtroEspecie = especie ? especies.find((e) => e.codigo === especie) : null;
    if (especie && !filtroEspecie) throw new DadosInvalidosError('Espécie inválida.', 'especie');

    const resultado = [];
    for (const f of FarmacoService.procurar(FarmacoService.indexar(farmacos), termo)) {
      if (classe && normalizar(f.classe) !== normalizar(classe)) continue;
      const bloqueadas = ValidadorSeguranca.especiesBloqueadas(f.contraindicacoes);
      const comPosologia = new Set(f.posologias.map((p) => p.especieId));
      const resumo = especies
        .filter((e) => comPosologia.has(e.id) || bloqueadas.has(e.id))
        .map((e) => ({ codigo: e.codigo, nome: e.nome, bloqueado: bloqueadas.has(e.id) }));   // UC01 A4
      if (filtroEspecie && !resumo.some((e) => e.codigo === filtroEspecie.codigo)) continue;
      resultado.push({ id: f.id, nome: f.nome, principioAtivo: f.principioAtivo, classe: f.classe, especies: resumo });
    }
    return resultado.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  /**
   * UC02 – Consultar Ficha do Fármaco.
   *
   * Devolve os dados gerais e, para cada espécie, as posologias, as
   * contraindicações ordenadas por gravidade e se "Calcular dose" fica
   * habilitado (A3 sem posologia, A4 bloqueio).
   *
   * @param {unknown} idBruto  parâmetro da rota
   * @throws {DadosInvalidosError} id não numérico
   * @throws {FarmacoIndisponivelError} fármaco inexistente ou inativo (A1, RN14)
   */
  async obterFicha(idBruto) {
    const id = lerId(idBruto);
    const [farmaco, especies] = await Promise.all([this.repositorio.obterFicha(id),
                                                    this.repositorio.listarEspecies()]);
    if (!farmaco) throw new FarmacoIndisponivelError();

    const bloqueadas = ValidadorSeguranca.especiesBloqueadas(farmaco.contraindicacoes);
    return {
      id: farmaco.id,
      nome: farmaco.nome,
      principioAtivo: farmaco.principioAtivo,
      classe: farmaco.classe,
      mecanismoAcao: farmaco.mecanismoAcao,
      indicacoes: farmaco.indicacoes,
      fonte: farmaco.fonte,
      apresentacoes: farmaco.apresentacoes.map((a) => a.toJSON()),
      especies: especies.map((e) => FarmacoService.resumoEspecie(farmaco, e, bloqueadas.has(e.id))),
    };
  }

  /** Bloco de uma aba de espécie na ficha. */
  static resumoEspecie(farmaco, especie, bloqueado) {
    const posologias = farmaco.posologiasDa(especie.id);
    const contraindicacoes = [...farmaco.contraindicacoesDa(especie.id)]
      .sort((a, b) => PRIORIDADE.get(a.gravidade) - PRIORIDADE.get(b.gravidade));
    const temMgKg = posologias.some((p) => p.tipo === 'MG_KG');

    let situacao = 'DISPONIVEL';
    if (bloqueado) situacao = 'BLOQUEADO';                                    // A4 / RN02
    else if (!temMgKg) situacao = especie.silvestre ? 'ESTIMATIVA' : 'SEM_POSOLOGIA';   // A3 / RN06

    return {
      codigo: especie.codigo,
      nome: especie.nome,
      situacao,
      podeCalcular: situacao === 'DISPONIVEL',
      // A4: com bloqueio a posologia não é exibida.
      posologias: bloqueado ? [] : posologias.map((p) => p.toJSON()),
      contraindicacoes: contraindicacoes.map((c) => c.toJSON()),
      aviso: contraindicacoes.length ? null : SEM_CONTRAINDICACAO,          // A2 / RN09
    };
  }

  /** Classes terapêuticas para os atalhos da busca. */
  listarClasses() {
    return this.repositorio.listarClasses();
  }

  /** Espécies e raças para os seletores da interface. */
  async listarEspecies() {
    return (await this.repositorio.listarEspecies()).map((e) => e.toJSON());
  }
}
