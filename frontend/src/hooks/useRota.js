import { useEffect, useState } from 'react';

/**
 * Roteamento simples por hash (#/farmaco/1), sem dependência externa.
 * O botão "voltar" do navegador funciona porque cada tela tem sua URL.
 *
 * Rotas: #/  ·  #/farmaco/:id  ·  #/calcular/:id?especie=CAO
 */
function lerRota() {
  const [caminho, busca = ''] = window.location.hash.replace(/^#/, '').split('?');
  const partes = caminho.split('/').filter(Boolean);
  return { tela: partes[0] ?? 'busca', id: partes[1] ?? null, params: new URLSearchParams(busca) };
}

export function useRota() {
  const [rota, setRota] = useState(lerRota);
  useEffect(() => {
    const atualizar = () => {
      setRota(lerRota());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', atualizar);
    return () => window.removeEventListener('hashchange', atualizar);
  }, []);
  return rota;
}

export const navegar = (hash) => {
  window.location.hash = hash;
};

/**
 * Abre a calculadora (UC03) com o fármaco de um resultado de busca, na
 * primeira espécie em que ele não está bloqueado.
 * @param {{ id: number, especies: { codigo: string, bloqueado: boolean }[] }} farmaco
 */
export function abrirCalculadora(farmaco) {
  const especie = farmaco.especies.find((e) => !e.bloqueado)?.codigo ?? 'CAO';
  navegar(`/calcular/${farmaco.id}?especie=${especie}`);
}
