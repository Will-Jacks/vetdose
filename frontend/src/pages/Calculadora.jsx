import { useState } from 'react';
import { api } from '../services/api';
import { navegar } from '../hooks/useRota';
import { useCarregar } from '../hooks/useCarregar';
import { br } from '../utils/formato';
import SeletorEspecie from '../components/SeletorEspecie';
import AlertaToxicidade from '../components/AlertaToxicidade';
import ResultadoDose, { AvisoLegal, DoseOculta } from '../components/ResultadoDose';
import MensagemErro from '../components/MensagemErro';
import SeletorFarmaco from '../components/SeletorFarmaco';
import { IconeVoltar } from '../components/Icones';

/** Posologia em mg/kg da espécie na ficha (para preencher o campo, RN05). */
const posologiaMgKg = (ficha, especie) =>
  ficha.especies.find((e) => e.codigo === especie)?.posologias.find((p) => p.tipo === 'MG_KG') ?? null;

/**
 * Tela 3 – Calculadora de dose por peso (UC03), com os alertas da Tela 4 (UC05).
 *
 * A resposta da API define o que aparece:
 *  - CALCULADO → alertas informativos + resultado;
 *  - CONFIRMACAO_PENDENTE → alertas + "Estou ciente"; a dose fica oculta;
 *  - erro FARMACO_BLOQUEADO → bloqueio total, sem dose e sem continuar;
 *  - erro com `detalhes.campo` → mensagem no campo; os dados digitados ficam.
 */
export default function Calculadora({ id, especieInicial }) {
  if (!id)
    return (
      <main className="pagina">
        <header className="ficha-topo">
          <h2>Calculadora de dose</h2>
          <p>Dose por peso (mg/kg)</p>
        </header>
        <SeletorFarmaco />
      </main>
    );
  return <FormularioDose id={id} especieInicial={especieInicial ?? 'CAO'} />;
}

function FormularioDose({ id, especieInicial }) {
  const carga = useCarregar(() => Promise.all([api.obterFicha(id), api.listarEspecies()]), [id]);
  const [form, setForm] = useState({ especie: especieInicial, racaId: '', peso: '', posologia: null, apresentacaoId: '' });
  const [ciente, setCiente] = useState(false);
  const [resposta, setResposta] = useState(null);   // { tipo, dados }
  const [erroCampo, setErroCampo] = useState(null); // { campo, mensagem }
  const [enviando, setEnviando] = useState(false);

  if (carga.carregando) return <main className="pagina"><p className="estado-vazio">Carregando…</p></main>;
  if (carga.erro)
    return <main className="pagina"><MensagemErro erro={carga.erro} aoTentarDeNovo={carga.recarregar} aoVoltar={() => navegar('/')} /></main>;

  const [ficha, especies] = carga.dados;
  const especie = especies.find((e) => e.codigo === form.especie) ?? especies[0];
  const referencia = posologiaMgKg(ficha, especie.codigo);
  const posologia = form.posologia ?? (referencia ? br(referencia.doseMin) : '');
  const apresentacaoId = form.apresentacaoId || String(ficha.apresentacoes[0]?.id ?? '');

  /** Qualquer mudança nos dados invalida o resultado e a confirmação anteriores. */
  const alterar = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: valor, ...(campo === 'especie' ? { racaId: '', posologia: null } : {}) }));
    setResposta(null);
    setCiente(false);
    if (erroCampo?.campo === campo || campo === 'especie') setErroCampo(null);
  };

  async function calcular(confirmado = false) {
    setEnviando(true);
    setErroCampo(null);
    try {
      const dados = await api.calcularPorPeso({
        farmacoId: ficha.id, especie: especie.codigo, racaId: form.racaId ? Number(form.racaId) : null,
        peso: form.peso, posologia, apresentacaoId: Number(apresentacaoId), ciente: confirmado,
      });
      setResposta({ tipo: dados.status === 'CALCULADO' ? 'resultado' : 'pendente', dados });
    } catch (erro) {
      if (erro.codigo === 'FARMACO_BLOQUEADO') setResposta({ tipo: 'bloqueio', dados: erro.detalhes });
      else if (erro.detalhes?.campo) { setResposta(null); setErroCampo({ campo: erro.detalhes.campo, mensagem: erro.message }); }
      else setResposta({ tipo: 'erro', dados: erro });
    } finally {
      setEnviando(false);
    }
  }

  const enviar = (e) => { e.preventDefault(); calcular(false); };
  const novoCalculo = () => { setForm((f) => ({ ...f, peso: '', posologia: null })); setResposta(null); setCiente(false); };
  const erroDe = (campo) => (erroCampo?.campo === campo ? <span className="erro-campo" role="alert">{erroCampo.mensagem}</span> : null);

  return (
    <main className="pagina">
      <button type="button" className="voltar" onClick={() => window.history.back()}><IconeVoltar /> Voltar</button>
      <header className="ficha-topo">
        <h2>Calculadora de dose</h2>
        <p>{ficha.nome} ({ficha.classe}) · dose por peso (mg/kg) · <a href="#/calcular">trocar fármaco</a></p>
      </header>

      <form className="formulario" onSubmit={enviar} noValidate>
        <fieldset>
          <legend>Espécie</legend>
          <SeletorEspecie especies={especies} valor={especie.codigo} aoMudar={(c) => alterar('especie', c)} />
          {erroDe('especie')}
        </fieldset>

        <label>
          Raça
          <select value={form.racaId} onChange={(e) => alterar('racaId', e.target.value)} disabled={!especie.racas.length}>
            <option value="">Sem raça definida</option>
            {especie.racas.map((r) => <option key={r.id} value={r.id}>{r.nome}{r.mutacaoMdr1 ? ' (MDR1)' : ''}</option>)}
          </select>
          {erroDe('racaId')}
        </label>

        <div className="linha">
          <label>
            Peso (kg)
            <input inputMode="decimal" value={form.peso} onChange={(e) => alterar('peso', e.target.value)}
              aria-invalid={erroCampo?.campo === 'peso'} placeholder="ex.: 15,0" />
            <small>faixa aceita: {br(especie.pesoMinKg)} a {br(especie.pesoMaxKg)} kg</small>
            {erroDe('peso')}
          </label>
          <label>
            Posologia (mg/kg)
            <input inputMode="decimal" value={posologia} onChange={(e) => alterar('posologia', e.target.value)}
              aria-invalid={erroCampo?.campo === 'posologia'} disabled={!referencia} />
            <small>{referencia ? `referência: ${br(referencia.doseMin)} a ${br(referencia.doseMax)} mg/kg` : 'sem posologia para a espécie'}</small>
            {erroDe('posologia')}
          </label>
        </div>

        <label>
          Apresentação
          <select value={apresentacaoId} onChange={(e) => alterar('apresentacaoId', e.target.value)}>
            {ficha.apresentacoes.map((a) => <option key={a.id} value={a.id}>{a.forma}</option>)}
          </select>
          {erroDe('apresentacaoId')}
        </label>

        <button type="submit" className="botao primario largo" disabled={enviando}>
          {enviando ? 'Calculando…' : 'Calcular'}
        </button>
      </form>

      {resposta?.tipo === 'bloqueio' && (
        <AlertaToxicidade modo="bloqueio" alertas={resposta.dados.alertas}
          aoVerAlternativas={() => navegar(`/?classe=${encodeURIComponent(ficha.classe)}`)} aoNovoCalculo={novoCalculo} />
      )}

      {resposta?.tipo === 'pendente' && (
        <>
          <AlertaToxicidade modo="confirmar" alertas={resposta.dados.alertas} ciente={ciente} aoMudarCiente={setCiente}
            aoCancelar={() => { setResposta(null); setCiente(false); }} aoContinuar={() => calcular(true)} />
          <DoseOculta />
          <AvisoLegal texto={resposta.dados.avisoLegal} />
        </>
      )}

      {resposta?.tipo === 'resultado' && (
        <>
          <AlertaToxicidade alertas={resposta.dados.alertas} />
          <ResultadoDose resultado={resposta.dados} />
        </>
      )}

      {resposta?.tipo === 'erro' && <MensagemErro erro={resposta.dados} aoTentarDeNovo={() => calcular(ciente)} />}
    </main>
  );
}
