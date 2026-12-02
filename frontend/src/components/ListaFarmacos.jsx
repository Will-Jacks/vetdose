import { abrirCalculadora, navegar } from '../hooks/useRota';
import { IconeCalculadora } from './Icones';

/**
 * Resultados da busca. Cada item abre a ficha (UC02); o botão "Calcular"
 * vai direto para a calculadora (UC03), sem passar pela ficha.
 * Com `soCalcular`, o item inteiro abre a calculadora (seletor da Calculadora).
 */
export default function ListaFarmacos({ farmacos, soCalcular = false }) {
  return (
    <ul className="lista-farmacos">
      {farmacos.map((f) => (
        <li key={f.id} className="item-farmaco">
          <button type="button" className="item-abrir"
            onClick={() => (soCalcular ? abrirCalculadora(f) : navegar(`/farmaco/${f.id}`))}>
            <strong>{f.nome}</strong>
            <span>{f.classe} · {f.principioAtivo}</span>
            <span className="tags">
              {f.especies.map((e) => (
                <span key={e.codigo} className={`tag ${e.bloqueado ? 'toxica' : ''}`}>
                  {e.bloqueado ? `Tóxico: ${e.nome}` : e.nome}
                </span>
              ))}
            </span>
          </button>
          {!soCalcular && (
            <button type="button" className="item-calcular" onClick={() => abrirCalculadora(f)}
              aria-label={`Calcular dose de ${f.nome}`}>
              <IconeCalculadora /> <span>Calcular</span>
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
