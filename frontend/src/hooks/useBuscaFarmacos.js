import { useEffect, useState } from 'react';
import { api } from '../services/api';

/**
 * Busca de fármacos enquanto o usuário digita (UC01, RN11).
 * Espera 300 ms sem digitação antes de chamar a API e só busca a partir de
 * 2 letras (ou com classe escolhida).
 *
 * `buscando` é derivado: verdadeiro enquanto o último resultado recebido não
 * corresponde aos filtros atuais (inclui a espera de 300 ms), para a interface
 * mostrar retorno imediato a cada tecla.
 */
export function useBuscaFarmacos({ termo, classe = '', especie = '' }) {
  const q = termo.trim();
  const pronto = q.length >= 2 || (q === '' && Boolean(classe));
  const chave = JSON.stringify([q, classe, especie]);
  const [estado, setEstado] = useState({ chave: null, resultados: null, erro: null });

  useEffect(() => {
    if (!pronto) return undefined;
    let vivo = true;
    const espera = setTimeout(() => {
      api.buscarFarmacos({ q, classe, especie })
        .then((resultados) => vivo && setEstado({ chave, resultados, erro: null }))
        .catch((erro) => vivo && setEstado({ chave, resultados: null, erro }));
    }, 300);
    return () => { vivo = false; clearTimeout(espera); };
  }, [chave, pronto, q, classe, especie]);

  if (!pronto) return { pronto, buscando: false, resultados: null, erro: null };
  const atual = estado.chave === chave;
  return { pronto, buscando: !atual, resultados: atual ? estado.resultados : null, erro: atual ? estado.erro : null };
}
