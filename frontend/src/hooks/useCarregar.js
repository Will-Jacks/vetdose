import { useCallback, useEffect, useState } from 'react';

/**
 * Executa uma carga assíncrona e expõe { dados, erro, carregando, recarregar }.
 * `deps` define quando recarregar (como no useEffect).
 */
export function useCarregar(carregar, deps) {
  const [estado, setEstado] = useState({ dados: null, erro: null, carregando: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const executar = useCallback(carregar, deps);

  const recarregar = useCallback(() => {
    let vivo = true;
    setEstado((e) => ({ ...e, erro: null, carregando: true }));
    executar()
      .then((dados) => vivo && setEstado({ dados, erro: null, carregando: false }))
      .catch((erro) => vivo && setEstado({ dados: null, erro, carregando: false }));
    return () => { vivo = false; };
  }, [executar]);

  useEffect(() => recarregar(), [recarregar]);
  return { ...estado, recarregar };
}
