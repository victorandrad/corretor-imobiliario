export const normalize = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const fmtBRL = (n: number) =>
  'R$ ' + n.toLocaleString('pt-BR');

export const fmtBRLshort = (n: number) => {
  if (n >= 1_000_000)
    return 'R$ ' + (n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 2).replace('.', ',') + ' mi';
  if (n >= 1_000)
    return 'R$ ' + Math.round(n / 1000) + ' mil';
  return fmtBRL(n);
};
