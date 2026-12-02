import { useState } from 'react';
import { api } from '../services/api';
import { navegar } from '../hooks/useRota';
import { useCarregar } from '../hooks/useCarregar';
import { br } from '../utils/formato';
import SeletorEspecie from '../components/SeletorEspecie';
import CardContraindicacao from '../components/CardContraindicacao';
import MensagemErro from '../components/MensagemErro';
import { IconeCalculadora, IconeVoltar } from '../components/Icones';

const MOTIVOS = {
  BLOQUEADO: 'Cálculo indisponível: fármaco tóxico para a espécie.',
  SEM_POSOLOGIA: 'Sem posologia cadastrada para esta espécie.',
  ESTIMATIVA: 'Sem posologia cadastrada; para silvestres só caberia a estimativa alométrica (UC06, fora desta versão).',
};

/**
 * Tela 2 – Ficha do fármaco (UC02).
 * Contraindicações da espécie no topo, por gravidade; seções recolhíveis;
 * "Calcular dose" abre o UC03 com fármaco e espécie preenchidos.
 */
export default function FichaFarmaco({ id, especieInicial = 'CAO' }) {
  const { dados: ficha, erro, carregando, recarregar } = useCarregar(() => api.obterFicha(id), [id]);
  const [especie, setEspecie] = useState(especieInicial);

  if (carregando) return <main className="pagina"><p className="estado-vazio">Carregando ficha…</p></main>;
  if (erro)
    return (
      <main className="pagina">
        <MensagemErro erro={erro} aoVoltar={() => navegar('/')}
          aoTentarDeNovo={erro.status === 404 || erro.status === 400 ? null : recarregar} />
      </main>
    );

  const bloco = ficha.especies.find((e) => e.codigo === especie) ?? ficha.especies[0];
  const bloqueadas = ficha.especies.filter((e) => e.situacao === 'BLOQUEADO').map((e) => e.codigo);

  return (
    <main className="pagina">
      <button type="button" className="voltar" onClick={() => window.history.back()}><IconeVoltar /> Voltar</button>

      <header className="ficha-topo">
        <h2>{ficha.nome}</h2>
        <p>{ficha.classe} · {ficha.principioAtivo}</p>
      </header>

      <SeletorEspecie especies={ficha.especies} valor={bloco.codigo} aoMudar={setEspecie} bloqueadas={bloqueadas} />

      <section className="bloco-contra" aria-label="Contraindicações e alertas">
        <h3>Contraindicações e alertas · {bloco.nome}</h3>
        {bloco.contraindicacoes.map((c) => <CardContraindicacao key={c.id} contraindicacao={c} />)}
        {bloco.aviso && <p className="aviso-literatura">{bloco.aviso}</p>}
      </section>

      <div className="secoes">
        <details open>
          <summary>Posologia · {bloco.nome}</summary>
          {bloco.posologias.length
            ? bloco.posologias.map((p) => (
              <p key={p.id}>
                <strong>{br(p.doseMin)}{p.doseMax !== p.doseMin ? `–${br(p.doseMax)}` : ''} {p.unidade}</strong>
                {' '}{p.via} · {p.frequencia} {p.tipo === 'CRI' && <em>(infusão contínua)</em>}
                <small className="fonte">Fonte: {p.fonte}</small>
              </p>
            ))
            : <p>{bloco.situacao === 'BLOQUEADO' ? 'Posologia não exibida: fármaco bloqueado para a espécie.' : 'Sem posologia cadastrada.'}</p>}
        </details>
        <details>
          <summary>Indicações</summary>
          <p>{ficha.indicacoes ?? 'Não informado.'}</p>
        </details>
        <details>
          <summary>Apresentações</summary>
          <ul>{ficha.apresentacoes.map((a) => <li key={a.id}>{a.forma}</li>)}</ul>
        </details>
        <details>
          <summary>Mecanismo de ação</summary>
          <p>{ficha.mecanismoAcao ?? 'Não informado.'}</p>
        </details>
      </div>

      <p className="fonte-geral">Fonte: {ficha.fonte}</p>

      <button type="button" className="botao primario largo" disabled={!bloco.podeCalcular}
        onClick={() => navegar(`/calcular/${ficha.id}?especie=${bloco.codigo}`)}>
        <IconeCalculadora /> Calcular dose
      </button>
      {!bloco.podeCalcular && <p className="motivo">{MOTIVOS[bloco.situacao]}</p>}
    </main>
  );
}
