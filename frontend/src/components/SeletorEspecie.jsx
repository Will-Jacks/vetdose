/**
 * Abas/opções de espécie. `bloqueadas` recebe códigos para marcar "tóxico".
 * @param {{ especies: {codigo:string,nome:string}[], valor:string, aoMudar:(c:string)=>void,
 *           bloqueadas?: string[], rotulo?: string }} props
 */
export default function SeletorEspecie({ especies, valor, aoMudar, bloqueadas = [], rotulo = 'Espécie' }) {
  return (
    <div className="seletor-especie" role="radiogroup" aria-label={rotulo}>
      {especies.map((e) => (
        <button key={e.codigo} type="button" role="radio" aria-checked={valor === e.codigo}
          className={`aba ${valor === e.codigo ? 'ativa' : ''} ${bloqueadas.includes(e.codigo) ? 'toxica' : ''}`}
          onClick={() => aoMudar(e.codigo)}>
          {e.nome}
        </button>
      ))}
    </div>
  );
}
