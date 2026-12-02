import { jest } from '@jest/globals';
import request from 'supertest';
import { criarApp } from '../src/app.js';
import { ServicoIndisponivelError } from '../src/errors/index.js';
import { ContraindicacaoRepositoryMemoria, FarmacoRepositoryMemoria } from './repositorios-memoria.js';

const app = criarApp({ farmacoRepository: new FarmacoRepositoryMemoria(),
                       contraindicacaoRepository: new ContraindicacaoRepositoryMemoria() });
const calcular = (corpo) => request(app).post('/api/calculos/peso').send(corpo);
const meloxicamCao = { farmacoId: 1, especie: 'CAO', racaId: 5, peso: '15', apresentacaoId: 1 };

test('com o build do frontend, serve a interface fora de /api', async () => {
  const fs = await import('node:fs'); const os = await import('node:os'); const path = await import('node:path');
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'vetdose-dist-'));
  fs.writeFileSync(path.join(pasta, 'index.html'), '<title>VetDose</title>');
  const appProd = criarApp({ farmacoRepository: new FarmacoRepositoryMemoria(),
    contraindicacaoRepository: new ContraindicacaoRepositoryMemoria(), frontend: pasta });
  expect((await request(appProd).get('/')).text).toContain('VetDose');
  expect((await request(appProd).get('/qualquer')).text).toContain('VetDose');
  expect((await request(appProd).get('/api/nao-existe')).status).toBe(404);   // API continua respondendo JSON
  expect((await request(appProd).get('/api/farmacos/1')).body.nome).toBe('Meloxicam');
  fs.rmSync(pasta, { recursive: true });
});

describe('UC01 – Buscar Fármaco', () => {
  test('termo parcial, sem acento e sem diferenciar maiúsculas (RN11)', async () => {
    const r = await request(app).get('/api/farmacos').query({ q: 'SODICA' });
    expect(r.status).toBe(200);
    expect(r.body.map((f) => f.nome)).toEqual(['Dipirona']);
  });
  test('menos de 2 letras → 400 (A1)', async () => {
    expect((await request(app).get('/api/farmacos').query({ q: 'a' })).status).toBe(400);
  });
  test('só classe lista a classe; inativo não aparece; bloqueio vem marcado (A2, A4)', async () => {
    const r = await request(app).get('/api/farmacos').query({ classe: 'analgesico', especie: 'GATO' });
    expect(r.body.map((f) => f.nome)).toEqual(['Paracetamol']);
    expect(r.body[0].especies).toContainEqual({ codigo: 'GATO', nome: 'Gato', bloqueado: true });
  });
});

test('GET /api/classes e /api/especies alimentam os seletores', async () => {
  expect((await request(app).get('/api/classes')).body).toContain('AINE');
  const especies = (await request(app).get('/api/especies')).body;
  expect(especies.map((e) => e.codigo)).toEqual(['CAO', 'GATO', 'EQUINO', 'SILVESTRE']);
  expect(especies[0]).toMatchObject({ pesoMinKg: '0.5', pesoMaxKg: '90' });
});

describe('UC02 – Consultar Ficha do Fármaco', () => {
  test('ficha com apresentações ativas e blocos por espécie', async () => {
    const r = await request(app).get('/api/farmacos/1');
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ nome: 'Meloxicam', classe: 'AINE' });
    expect(r.body.apresentacoes.map((a) => a.id)).toEqual([1, 2]);
    const cao = r.body.especies.find((e) => e.codigo === 'CAO');
    expect(cao).toMatchObject({ situacao: 'DISPONIVEL', podeCalcular: true });
    expect(cao.aviso).toMatch(/consulte a literatura/);                      // A2 / RN09
    const gato = r.body.especies.find((e) => e.codigo === 'GATO');
    expect(gato.contraindicacoes[0].gravidade).toBe('CAUTELA');
    expect(gato.aviso).toBeNull();
  });
  test('sem posologia: SEM_POSOLOGIA; silvestre: ESTIMATIVA (A3)', async () => {
    const r = await request(app).get('/api/farmacos/1');
    expect(r.body.especies.find((e) => e.codigo === 'EQUINO')).toMatchObject({ situacao: 'SEM_POSOLOGIA', podeCalcular: false });
    expect(r.body.especies.find((e) => e.codigo === 'SILVESTRE')).toMatchObject({ situacao: 'ESTIMATIVA', podeCalcular: false });
  });
  test('bloqueio: sem posologia exibida e sem calcular (A4)', async () => {
    const gato = (await request(app).get('/api/farmacos/6')).body.especies.find((e) => e.codigo === 'GATO');
    expect(gato).toMatchObject({ situacao: 'BLOQUEADO', podeCalcular: false, posologias: [] });
    expect(gato.contraindicacoes[0].gravidade).toBe('BLOQUEIO');
  });
  test('inativo ou inexistente → 404; id inválido → 400 (A1)', async () => {
    expect((await request(app).get('/api/farmacos/7')).status).toBe(404);
    expect((await request(app).get('/api/farmacos/999')).status).toBe(404);
    expect((await request(app).get('/api/farmacos/abc')).status).toBe(400);
  });
  test('falha no Supabase → 503 (A5)', async () => {
    const repo = new FarmacoRepositoryMemoria();
    repo.obterFicha = async () => { throw new ServicoIndisponivelError(new Error('rede')); };
    const appFalha = criarApp({ farmacoRepository: repo, contraindicacaoRepository: new ContraindicacaoRepositoryMemoria() });
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const r = await request(appFalha).get('/api/farmacos/1');
    spy.mockRestore();
    expect(r.status).toBe(503);
    expect(r.body.erro).toBe('SERVICO_INDISPONIVEL');
  });
});

describe('UC03 – Calcular Dose por Peso (inclui UC05)', () => {
  test('exemplo do documento: meloxicam, cão 15 kg, 0,1 mg/kg, 1,5 mg/mL → 1,50 mg e 1,00 mL', async () => {
    const r = await calcular(meloxicamCao);
    expect(r.status).toBe(200);
    expect(r.body.status).toBe('CALCULADO');
    expect(r.body.dose.mg).toBe('1.50');
    expect(r.body.quantidade).toMatchObject({ arredondada: '1.00', unidade: 'mL', alteraMaisDe10: false });
    expect(r.body.formula[0]).toBe('Dose = 15 kg × 0,1 mg/kg = 1,50 mg');          // RN12
    expect(r.body.avisoLegal).toMatch(/Ferramenta de apoio/);                    // RN09
    expect(r.body.alertas).toEqual([]);
    expect(r.body).toMatchObject({ via: 'VO', frequencia: 'a cada 24 h' });
  });
  test('sem raça: aviso de restrições raciais não verificadas (A3)', async () => {
    const r = await calcular({ ...meloxicamCao, racaId: null });
    expect(r.body.alertas.map((a) => a.tipo)).toEqual(['RACA_NAO_INFORMADA']);
  });
  test('peso inválido → 422 PESO_INVALIDO no campo peso (E1)', async () => {
    const r = await calcular({ ...meloxicamCao, peso: '120' });
    expect(r.status).toBe(422);
    expect(r.body).toMatchObject({ erro: 'PESO_INVALIDO', regra: 'RN04', detalhes: { campo: 'peso', max: '90' } });
  });
  test('sem posologia → 422; silvestre sinaliza estimativa (E2, A1)', async () => {
    const equino = await calcular({ ...meloxicamCao, especie: 'EQUINO', racaId: null, peso: '400' });
    expect(equino.status).toBe(422);
    expect(equino.body).toMatchObject({ erro: 'POSOLOGIA_NAO_CADASTRADA', detalhes: { permiteEstimativa: false } });
    const quati = await calcular({ ...meloxicamCao, especie: 'SILVESTRE', racaId: null, peso: '4' });
    expect(quati.body.detalhes.permiteEstimativa).toBe(true);
  });
  test('paracetamol em gato → 422 FARMACO_BLOQUEADO, sem dose (E3, RN02)', async () => {
    const r = await calcular({ farmacoId: 6, especie: 'GATO', peso: '4', apresentacaoId: 6, ciente: true });
    expect(r.status).toBe(422);
    expect(r.body.erro).toBe('FARMACO_BLOQUEADO');
    expect(r.body.detalhes.alertas[0].gravidade).toBe('BLOQUEIO');
    expect(r.body.dose).toBeUndefined();
  });
  test('ivermectina em Collie: dose oculta até "Estou ciente" (A2, RN03)', async () => {
    const corpo = { farmacoId: 5, especie: 'CAO', racaId: 1, peso: '25', apresentacaoId: 5 };
    const pendente = await calcular(corpo);
    expect(pendente.body).toMatchObject({ status: 'CONFIRMACAO_PENDENTE', dose: null, pendencias: ['RESTRICAO_RACA'] });
    const ciente = await calcular({ ...corpo, ciente: true });
    expect(ciente.body.status).toBe('CALCULADO');
    expect(ciente.body.alertas[0]).toMatchObject({ gravidade: 'CONTRAINDICADO', exigeConfirmacao: true });
  });
  test('superdosagem exige confirmação; subdosagem só avisa (A4, RN05)', async () => {
    const acima = await calcular({ ...meloxicamCao, posologia: '0,3' });
    expect(acima.body).toMatchObject({ status: 'CONFIRMACAO_PENDENTE', pendencias: ['SUPERDOSAGEM'] });
    const confirmada = await calcular({ ...meloxicamCao, posologia: '0.3', ciente: true });
    expect(confirmada.body.dose.mg).toBe('4.50');
    const abaixo = await calcular({ ...meloxicamCao, posologia: '0.05' });
    expect(abaixo.body.status).toBe('CALCULADO');
    expect(abaixo.body.alertas.map((a) => a.tipo)).toEqual(['SUBDOSAGEM']);
  });
  test('arredondamento > 10%: exata e arredondada (A5, RN01)', async () => {
    const r = await calcular({ farmacoId: 5, especie: 'CAO', racaId: 5, peso: '15', apresentacaoId: 5 });
    expect(r.body.quantidade).toMatchObject({ exata: '1.324', arredondada: '1.00', unidade: 'comprimido(s)',
                                              alteraMaisDe10: true });
  });
  test('quantidade abaixo da menor unidade: sem "0,00 mL", com alerta (RN01)', async () => {
    // ivermectina 0,006 mg/kg × 25 kg = 0,15 mg ÷ 10 mg/mL = 0,015 mL (< 0,05 mL)
    const r = await calcular({ farmacoId: 5, especie: 'CAO', racaId: 5, peso: '25', apresentacaoId: 8 });
    expect(r.body.dose.mg).toBe('0.15');
    expect(r.body.quantidade).toMatchObject({ exata: '0.015', arredondada: null, abaixoDoMinimo: true });
    expect(r.body.alertas.map((a) => a.tipo)).toContain('QUANTIDADE_ABAIXO_DO_MINIMO');
  });
  test('mcg/mL convertido para mg/mL na conta (RN12)', async () => {
    const r = await calcular({ farmacoId: 4, especie: 'CAO', racaId: 5, peso: '20', apresentacaoId: 4 });
    expect(r.body.dose.mg).toBe('0.04');
    expect(r.body.quantidade.arredondada).toBe('0.80');
    expect(r.body.formula).toContain('Concentração = 50 mcg/mL ÷ 1000 = 0,05 mg/mL');
  });
  test('entradas inconsistentes → 400', async () => {
    expect((await calcular({ ...meloxicamCao, racaId: 7 })).status).toBe(400);           // raça de gato
    expect((await calcular({ ...meloxicamCao, apresentacaoId: 3 })).status).toBe(400);   // de outro fármaco
    expect((await calcular({ ...meloxicamCao, apresentacaoId: 9 })).status).toBe(400);   // inativa
    expect((await calcular({ ...meloxicamCao, especie: 'BOI' })).status).toBe(400);
    expect((await calcular({ ...meloxicamCao, posologia: '-1' })).status).toBe(400);
    const r = await request(app).post('/api/calculos/peso').set('Content-Type', 'application/json').send('{x');
    expect(r.status).toBe(400);
  });
  test('fármaco inativo → 404 (RN14)', async () => {
    expect((await calcular({ ...meloxicamCao, farmacoId: 7 })).status).toBe(404);
  });
});
