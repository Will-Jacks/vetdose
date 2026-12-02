import { IconeBusca, IconeCapsula } from './Icones';

export default function Cabecalho() {
  return (
    <header className="header">
      <div className="header-inner">
        <a href="#/" className="brand">
          <div className="brand-icon"><IconeCapsula /></div>
          <span className="brand-name">VetDose</span>
        </a>
        <nav className="navigation">
          <a href="#/" className="nav-item"><IconeBusca size={20} /><span>Buscar fármaco</span></a>
        </nav>
      </div>
    </header>
  );
}
