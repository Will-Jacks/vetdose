import { GRAVIDADES } from '../utils/formato';

/** Uma contraindicação da ficha (UC02), colorida pela gravidade. */
export default function CardContraindicacao({ contraindicacao: c }) {
  const g = GRAVIDADES[c.gravidade];
  return (
    <div className={`card-contra ${g.classe}`}>
      <span className="selo">{g.rotulo}{c.raca ? ` · ${c.raca}` : ''}</span>
      <p>{c.justificativa}</p>
      <small>Fonte: {c.fonte}</small>
    </div>
  );
}
