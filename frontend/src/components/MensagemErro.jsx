/** Falha de carregamento com "Tentar novamente" (UC02 A5, UC03 E4). */
export default function MensagemErro({ erro, aoTentarDeNovo, aoVoltar }) {
  return (
    <div className="mensagem-erro" role="alert">
      <p>{erro.message}</p>
      <div className="acoes">
        {aoTentarDeNovo && <button type="button" className="botao primario" onClick={aoTentarDeNovo}>Tentar novamente</button>}
        {aoVoltar && <button type="button" className="botao" onClick={aoVoltar}>Voltar à busca</button>}
      </div>
    </div>
  );
}
