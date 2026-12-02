import { Arredondador } from '../src/modules/calculo/Arredondador.js';
import { Paciente } from '../src/modules/calculo/Paciente.js';
import { Apresentacao } from '../src/modules/farmacos/Apresentacao.js';
import { Especie } from '../src/modules/farmacos/Especie.js';
import { FarmacoService } from '../src/modules/farmacos/farmaco.service.js';
import { Alerta, PRIORIDADE } from '../src/modules/seguranca/Alerta.js';
import { ValidadorSeguranca } from '../src/modules/seguranca/ValidadorSeguranca.js';
import { Contraindicacao } from '../src/modules/seguranca/Contraindicacao.js';
import { PesoInvalidoError } from '../src/errors/index.js';
import { Decimal } from '../src/shared/decimal.js';
import { FarmacoRepositoryMemoria } from './repositorios-memoria.js';

const cao = new Especie({ id: 1, codigo: 'CAO', nome: 'Cão', silvestre: false, pesoMinKg: '0.5', pesoMaxKg: '90' });
const liquido = new Apresentacao({ id: 1, forma: 'Susp.', concentracao: '1.5', unidade: 'mg/mL' });
const comprimidoMeio = new Apresentacao({ id: 2, forma: 'Comp.', concentracao: '10', unidade: 'mg/un', fracaoMinima: '0.5' });

describe('RN01 – Arredondador', () => {
  test('líquido ≥ 1 mL arredonda a 0,1 mL', () => {
    const r = Arredondador.arredondar(new Decimal('1.04'), liquido);
    expect(r.arredondada.toFixed(2)).toBe('1.00');
    expect(r.alteraMaisDe10).toBe(false);
  });
  test('líquido < 1 mL arredonda a 0,05 mL (0,373 → 0,35)', () => {
    expect(Arredondador.arredondar(new Decimal('0.373'), liquido).arredondada.toFixed(2)).toBe('0.35');
  });
  test('quantidade menor que meio passo não vira zero: sinaliza abaixoDoMinimo', () => {
    const r = Arredondador.arredondar(new Decimal('0.015'), liquido);
    expect(r.abaixoDoMinimo).toBe(true);
    expect(Arredondador.arredondar(new Decimal('0.03'), liquido).abaixoDoMinimo).toBe(false); // vira 0,05
  });
  test('comprimido arredonda à fração mínima e sinaliza desvio > 10%', () => {
    const r = Arredondador.arredondar(new Decimal('0.3'), comprimidoMeio);
    expect(r.arredondada.toFixed(2)).toBe('0.50');
    expect(r.alteraMaisDe10).toBe(true);
  });
});

describe('RN04 – Paciente valida o peso no construtor', () => {
  test.each([['abc'], [''], [null], ['0'], ['-2'], ['0.4'], ['90.1']])('peso %p lança PesoInvalidoError', (peso) => {
    expect(() => new Paciente({ especie: cao, peso })).toThrow(PesoInvalidoError);
  });
  test('aceita vírgula decimal e os limites da faixa', () => {
    expect(new Paciente({ especie: cao, peso: '15,5' }).pesoKg.toString()).toBe('15.5');
    expect(() => new Paciente({ especie: cao, peso: '0.5' })).not.toThrow();
    expect(() => new Paciente({ especie: cao, peso: 90 })).not.toThrow();
  });
});

describe('Estruturas de dados', () => {
  test('PRIORIDADE (Map) ordena BLOQUEIO → CONTRAINDICADO → CAUTELA → AVISO', () => {
    expect([...PRIORIDADE.keys()]).toEqual(['BLOQUEIO', 'CONTRAINDICADO', 'CAUTELA', 'AVISO']);
    const ordenados = Alerta.ordenar([
      Alerta.racaNaoInformada(),
      new Alerta({ gravidade: 'CAUTELA', tipo: 'X', mensagem: 'c' }),
      new Alerta({ gravidade: 'BLOQUEIO', tipo: 'X', mensagem: 'b' }),
    ]);
    expect(ordenados.map((a) => a.gravidade)).toEqual(['BLOQUEIO', 'CAUTELA', 'AVISO']);
  });

  test('especiesBloqueadas devolve um Set sem repetição', () => {
    const c = (especieId, gravidade) => new Contraindicacao({ id: 1, especieId, gravidade, justificativa: '', fonte: '' });
    const s = ValidadorSeguranca.especiesBloqueadas([c(2, 'BLOQUEIO'), c(2, 'BLOQUEIO'), c(1, 'CAUTELA')]);
    expect(s).toEqual(new Set([2]));
  });

  test('índice Map acha por nome exato, princípio ativo e termo parcial sem acento', async () => {
    const indice = FarmacoService.indexar(await new FarmacoRepositoryMemoria().listarAtivos());
    expect([...FarmacoService.procurar(indice, 'dipirona')].map((f) => f.nome)).toEqual(['Dipirona']);
    expect([...FarmacoService.procurar(indice, 'sodica')].map((f) => f.nome)).toEqual(['Dipirona']);
    // "meloxicam" é nome e princípio ativo: o Set evita duplicar o resultado.
    expect([...FarmacoService.procurar(indice, 'melox')]).toHaveLength(1);
  });
});
