import { useState } from 'react';
import { useBuscaFarmacos } from '../hooks/useBuscaFarmacos';
import { abrirCalculadora } from '../hooks/useRota';
import ListaFarmacos from './ListaFarmacos';
import { IconeBusca } from './Icones';

/** Escolha do fármaco quando a calculadora é aberta pelo cabeçalho. */
export default function SeletorFarmaco() {
  const [termo, setTermo] = useState('');
  const { buscando, resultados, erro } = useBuscaFarmacos({ termo });
  const aoTeclar = (e) => { if (e.key === 'Enter' && resultados?.length) abrirCalculadora(resultados[0]); };

  return (
    <div className="seletor-farmaco">
      <label htmlFor="busca-calc">Qual fármaco?</label>
      <div className="search-box compacta">
        <IconeBusca size={22} />
        <input id="busca-calc" type="search" value={termo} onChange={(e) => setTermo(e.target.value)}
          onKeyDown={aoTeclar} autoFocus placeholder="Nome ou princípio ativo" />
        {buscando && <span className="status-busca buscando"><span className="spinner" aria-hidden="true" />buscando…</span>}
      </div>
      {erro && <p className="estado-vazio erro">{erro.message}</p>}
      {resultados?.length === 0 && <p className="estado-vazio">Nenhum fármaco encontrado.</p>}
      {resultados?.length > 0 && <ListaFarmacos farmacos={resultados} soCalcular />}
    </div>
  );
}
