import { GRAVIDADES } from '../utils/formato';
import { IconeAlerta, IconeInfo } from './Icones';

/**
 * Alertas de segurança (UC05) exibidos ANTES da dose (Tela 4).
 *
 * modo:
 *  - "bloqueio": BLOQUEIO TOTAL, sem dose e sem opção de continuar (RN02);
 *  - "confirmar": exige "Estou ciente" para liberar a dose (RN03, RN05);
 *  - "informativo": alertas que acompanham uma dose já liberada.
 */
export default function AlertaToxicidade({ alertas, modo = 'informativo', ciente = false, aoMudarCiente,
  aoContinuar, aoCancelar, aoVerAlternativas, aoNovoCalculo }) {
  if (!alertas?.length) return null;

  return (
    <section className={`alertas alertas-${modo}`} aria-live="polite">
      {modo === 'bloqueio' && <h3 className="alertas-titulo"><IconeAlerta /> Bloqueio total</h3>}
      {modo === 'confirmar' && <h3 className="alertas-titulo"><IconeAlerta /> Confirmação necessária</h3>}

      {alertas.map((a, i) => {
        const g = GRAVIDADES[a.gravidade] ?? GRAVIDADES.AVISO;
        return (
          <div key={`${a.tipo}-${i}`} className={`alerta ${g.classe}`} role={a.gravidade === 'AVISO' ? 'note' : 'alert'}>
            <span className="selo">{a.gravidade === 'AVISO' ? <IconeInfo size={14} /> : <IconeAlerta size={14} />} {g.rotulo}</span>
            <p>{a.mensagem}</p>
            {a.fonte && <small>Fonte: {a.fonte}</small>}
          </div>
        );
      })}

      {modo === 'bloqueio' && (
        <>
          <p className="sem-dose"><strong>Nenhuma dose será exibida.</strong> Não há opção de continuar.</p>
          <div className="acoes">
            <button type="button" className="botao primario" onClick={aoVerAlternativas}>Ver alternativas da classe</button>
            <button type="button" className="botao" onClick={aoNovoCalculo}>Novo cálculo</button>
          </div>
        </>
      )}

      {modo === 'confirmar' && (
        <>
          <label className="ciente">
            <input type="checkbox" checked={ciente} onChange={(e) => aoMudarCiente(e.target.checked)} />
            Estou ciente do risco e assumo a decisão
          </label>
          <div className="acoes">
            <button type="button" className="botao" onClick={aoCancelar}>Cancelar</button>
            <button type="button" className="botao primario" disabled={!ciente} onClick={aoContinuar}>Continuar</button>
          </div>
        </>
      )}
    </section>
  );
}
