import { IconeBusca, IconeCalculadora, IconeCapsula } from './Icones';

/** Cabeçalho com atalhos para as duas tarefas principais: buscar e calcular. */
export default function Cabecalho({ tela }) {
  return (
    <header className="header">
      <div className="header-inner">
        <a href="#/" className="brand">
          <div className="brand-icon"><IconeCapsula /></div>
          <span className="brand-name">VetDose</span>
        </a>
        <nav className="navigation">
          <a href="#/" className={`nav-item ${tela === 'busca' ? 'atual' : ''}`}>
            <IconeBusca size={20} /><span>Buscar</span>
          </a>
          <div className="nav-divider" />
          <a href="#/calcular" className={`nav-item ${tela === 'calcular' ? 'atual' : ''}`}>
            <IconeCalculadora /><span>Calculadora</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
