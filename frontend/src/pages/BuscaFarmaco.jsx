import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { navegar } from '../hooks/useRota';
import { useBuscaFarmacos } from '../hooks/useBuscaFarmacos';
import { IconeBusca, IconeEscudo } from '../components/Icones';
import ListaFarmacos from '../components/ListaFarmacos';

/**
 * Tela 1 – Busca de fármacos (UC01).
 * Ao começar a busca, o hero recolhe e os resultados aparecem logo abaixo da
 * caixa, sem rolagem; a caixa mostra "buscando…" e a quantidade encontrada.
 * Enter abre a ficha do primeiro resultado; "Calcular" vai direto ao UC03.
 */
export default function BuscaFarmaco({ classeInicial = '' }) {
  const [termo, setTermo] = useState('');
  const [classe, setClasse] = useState(classeInicial);
  const [especie, setEspecie] = useState('');
  const [classes, setClasses] = useState([]);
  const [especies, setEspecies] = useState([]);
  const { pronto, buscando, resultados, erro } = useBuscaFarmacos({ termo, classe, especie });

  useEffect(() => {
    api.listarClasses().then(setClasses).catch(() => {});
    api.listarEspecies().then(setEspecies).catch(() => {});
  }, []);

  const ativo = termo.trim() !== '' || Boolean(classe) || Boolean(especie);
  const limpar = () => { setTermo(''); setClasse(''); setEspecie(''); };
  const aoTeclar = (e) => {
    if (e.key === 'Enter' && resultados?.length) navegar(`/farmaco/${resultados[0].id}`);
    if (e.key === 'Escape') limpar();
  };

  let status = null;
  if (buscando) status = <span className="status-busca buscando"><span className="spinner" aria-hidden="true" />buscando…</span>;
  else if (resultados) status = <span className="status-busca">{resultados.length} resultado(s)</span>;
  else if (termo.trim().length === 1) status = <span className="status-busca">mín. 2 letras</span>;

  return (
    <main>
      <section className={`hero ${ativo ? 'compacto' : ''}`}>
        <div className="hero-content">
          <div className="hero-intro" aria-hidden={ativo}>
            <div className="eyebrow"><span className="eyebrow-dot" /><span>GUIA FARMACOLÓGICO VETERINÁRIO</span></div>
            <h1>
              <span className="title-dark">Decisões mais rápidas.</span>
              <span className="title-blue">Cuidados mais precisos.</span>
            </h1>
            <p className="hero-description">
              Encontre informações farmacológicas e calcule doses com clareza
              <br className="desktop-break" />&nbsp;durante sua rotina clínica.
            </p>
          </div>

          <div className="search-box">
            <IconeBusca size={27} />
            <input type="search" value={termo} onChange={(e) => setTermo(e.target.value)} onKeyDown={aoTeclar}
              autoFocus placeholder="Busque por medicamento ou princípio ativo..."
              aria-label="Buscar medicamento ou princípio ativo" aria-describedby="status-busca" />
            <span id="status-busca" aria-live="polite">{status}</span>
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
            {ativo && <button type="button" className="limpar" onClick={limpar}>Limpar</button>}
          </div>

          {ativo && (
            <div className="resultados-busca">
              {!pronto && <p className="estado-vazio">Digite ao menos 2 letras ou escolha uma classe.</p>}
              {erro && <p className="estado-vazio erro">{erro.message}</p>}
              {resultados?.length === 0 && <p className="estado-vazio">Nenhum fármaco encontrado.</p>}
              {resultados?.length > 0 && <ListaFarmacos farmacos={resultados} />}
            </div>
          )}

          {!ativo && (
            <div className="disclaimer">
              <IconeEscudo />
              <span>Protótipo acadêmico para estudo; não substitui a bula nem a decisão do médico veterinário.</span>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
