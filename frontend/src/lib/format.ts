// Formatage localisé (français).

const dateTimeFmt = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

const numberFmt = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 1,
});

export function formatDate(epochMs: number): string {
  return dateTimeFmt.format(new Date(epochMs));
}

export function formatNumber(n: number): string {
  return numberFmt.format(n);
}

// Affiche un pourcentage (« 97,5 % ») ; tiret si non défini.
export function formatPercent(n: number): string {
  return `${numberFmt.format(n)} %`;
}
