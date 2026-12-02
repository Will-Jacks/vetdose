import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { navegar } from '../hooks/useRota';
import { IconeBusca, IconeEscudo } from '../components/Icones';

/**
 * Tela 1 – Busca de fármacos (UC01). O toque em um resultado abre a ficha (UC02).
 * Busca enquanto o usuário digita (com espera de 300 ms), a partir de 2 letras (RN11).
 */
export default function BuscaFarmaco({ classeInicial = '' }) {
  const [termo, setTermo] = useState('');
  const [classe, setClasse] = useState(classeInicial);
  const [especie, setEspecie] = useState('');
  const [classes, setClasses] = useState([]);
  const [especies, setEspecies] = useState([]);
  const [estado, setEstado] = useState({ resultados: null, erro: null, carregando: false });

  useEffect(() => {
    api.listarClasses().then(setClasses).catch(() => {});
    api.listarEspecies().then(setEspecies).catch(() => {});
  }, []);

  const pronto = termo.trim().length >= 2 || (termo.trim() === '' && classe);

  useEffect(() => {
    if (!pronto) return undefined;
    let vivo = true;
    const espera = setTimeout(() => {
      setEstado((e) => ({ ...e, carregando: true }));
      api.buscarFarmacos({ q: termo.trim(), classe, especie })
        .then((resultados) => vivo && setEstado({ resultados, erro: null, carregando: false }))
        .catch((erro) => vivo && setEstado({ resultados: null, erro, carregando: false }));
    }, 300);
    return () => { vivo = false; clearTimeout(espera); };
  }, [termo, classe, especie, pronto]);

  const limpar = () => { setTermo(''); setClasse(''); setEspecie(''); };
  // Sem termo válido, o resultado anterior deixa de valer (estado derivado, sem setState no efeito).
  const { resultados, erro, carregando } = pronto ? estado : { resultados: null, erro: null, carregando: false };

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-dot" /><span>GUIA FARMACOLÓGICO VETERINÁRIO</span></div>
          <h1>
            <span className="title-dark">Decisões mais rápidas.</span>
            <span className="title-blue">Cuidados mais precisos.</span>
          </h1>
          <p className="hero-description">
            Encontre informações farmacológicas e calcule doses com clareza
            <br className="desktop-break" />&nbsp;durante sua rotina clínica.
          </p>

          <div className="search-box">
            <IconeBusca size={27} />
            <input type="search" value={termo} onChange={(e) => setTermo(e.target.value)} autoFocus
              placeholder="Busque por medicamento ou princípio ativo..."
              aria-label="Buscar medicamento ou princípio ativo" />
          </div>

          <div className="filtros">
            <select value={especie} onChange={(e) => setEspecie(e.target.value)} aria-label="Filtrar por espécie">
              <option value="">Todas as espécies</option>
              {especies.map((e) => <option key={e.codigo} value={e.codigo}>{e.nome}</option>)}
            </select>
            <div className="chips" role="group" aria-label="Classe terapêutica">
              {classes.map((c) => (
                <button key={c} type="button" className={`chip ${classe === c ? 'ativo' : ''}`}
                  onClick={() => setClasse(classe === c ? '' : c)}>{c}</button>
              ))}
            </div>
          </div>

          <div className="disclaimer">
            <IconeEscudo />
            <span>Protótipo acadêmico para estudo; não substitui a bula nem a decisão do médico veterinário.</span>
          </div>
        </div>
      </section>

      <section className="featured">
        <div className="section-header">
          <div>
            <div className="section-label">RESULTADOS</div>
            <h2>{classe ? `Classe: ${classe}` : 'Fármacos'}</h2>
          </div>
          {resultados && <span className="item-count">{resultados.length} resultado(s)</span>}
        </div>

        {!pronto && <p className="estado-vazio">Digite ao menos 2 letras ou escolha uma classe.</p>}
        {carregando && <p className="estado-vazio">Buscando…</p>}
        {erro && <p className="estado-vazio erro">{erro.message}</p>}
        {resultados?.length === 0 && (
          <div className="estado-vazio">
            <p>Nenhum fármaco encontrado.</p>
            <button type="button" className="botao" onClick={limpar}>Limpar filtros</button>
          </div>
        )}

        <ul className="lista-farmacos">
          {resultados?.map((f) => (
            <li key={f.id}>
              <button type="button" className="item-farmaco" onClick={() => navegar(`/farmaco/${f.id}`)}>
                <div>
                  <strong>{f.nome}</strong>
                  <span>{f.classe} · {f.principioAtivo}</span>
                  <div className="tags">
                    {f.especies.map((e) => (
                      <span key={e.codigo} className={`tag ${e.bloqueado ? 'toxica' : ''}`}>
                        {e.bloqueado ? `Tóxico: ${e.nome}` : e.nome}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="seta" aria-hidden="true">›</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
