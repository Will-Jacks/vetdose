import './App.css';
import { useRota } from './hooks/useRota';
import Cabecalho from './components/Cabecalho';
import BuscaFarmaco from './pages/BuscaFarmaco';
import FichaFarmaco from './pages/FichaFarmaco';
import Calculadora from './pages/Calculadora';

/** Fluxo: Busca (UC01) → Ficha (UC02) → Calculadora + alertas (UC03 + UC05). */
export default function App() {
  const { tela, id, params } = useRota();
  const especie = params.get('especie') ?? undefined;

  let pagina;
  if (tela === 'farmaco' && id) pagina = <FichaFarmaco key={id} id={id} especieInicial={especie} />;
  else if (tela === 'calcular') pagina = <Calculadora key={`${id}-${especie}`} id={id} especieInicial={especie} />;
  else pagina = <BuscaFarmaco key={params.get('classe') ?? ''} classeInicial={params.get('classe') ?? ''} />;

  return (
    <div className="app">
      <Cabecalho tela={tela} />
      {pagina}
    </div>
  );
}
