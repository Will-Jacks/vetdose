/** "1.50" → "1,50" (a API envia números como texto com ponto, sem perder casas). */
export const br = (valor) => (valor === null || valor === undefined ? '' : String(valor).replace('.', ','));

/** Rótulo e estilo de cada gravidade de alerta. */
export const GRAVIDADES = {
  BLOQUEIO: { rotulo: 'Bloqueio total', classe: 'grav-bloqueio' },
  CONTRAINDICADO: { rotulo: 'Contraindicado', classe: 'grav-contra' },
  CAUTELA: { rotulo: 'Cautela', classe: 'grav-cautela' },
  AVISO: { rotulo: 'Aviso', classe: 'grav-aviso' },
};
