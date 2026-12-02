import { br } from '../utils/formato';
import { IconeCadeado, IconeEscudo } from './Icones';

/** Aviso legal exibido em todo resultado (RN09). */
export function AvisoLegal({ texto }) {
  return <p className="aviso-legal"><IconeEscudo size={16} /> {texto}</p>;
}

/** Área de dose ainda oculta (aguardando "Estou ciente"). */
export function DoseOculta() {
  return (
    <div className="resultado oculto">
      <IconeCadeado /> <span>Dose oculta até a confirmação</span>
    </div>
  );
}

/**
 * Resultado do UC03 (Tela 3): dose em mg, quantidade arredondada, via,
 * frequência, fórmula com unidades (RN12) e aviso legal (RN09).
 * Se o arredondamento muda a dose em mais de 10%, mostra exata e arredondada (RN01).
 */
export default function ResultadoDose({ resultado: r }) {
  const q = r.quantidade;
  return (
    <section className="resultado" aria-live="polite">
      <span className="rotulo">Resultado</span>
      <div className="numeros">
        <div>
          <strong className="dose">{br(r.dose.mg)} mg</strong>
          <span className="sub">{r.via} · {r.frequencia}</span>
        </div>
        <div className="quantidade">
          <strong>{q.abaixoDoMinimo ? `${br(q.exata)} ${q.unidade} (exata)` : `${br(q.arredondada)} ${q.unidade}`}</strong>
          <span className="sub">{r.apresentacao.forma}</span>
        </div>
      </div>

      {q.alteraMaisDe10 && (
        <p className="aviso-arredondamento">
          O arredondamento altera a dose em {br(q.desvioPercentual)}%: exata {br(q.exata)} {q.unidade},
          arredondada {br(q.arredondada)} {q.unidade}.
        </p>
      )}

      <ul className="formula">
        {r.formula.map((linha) => <li key={linha}>{linha}</li>)}
        <li>Faixa de referência: {br(r.posologia.doseMin)}–{br(r.posologia.doseMax)} {r.posologia.unidade} · Fonte: {r.fonte}</li>
      </ul>
      <AvisoLegal texto={r.avisoLegal} />
    </section>
  );
}
