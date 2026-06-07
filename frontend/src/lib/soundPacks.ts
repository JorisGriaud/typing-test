// Catalogue des packs de sons de frappe.
// - 'synth' : sons synthétisés via la Web Audio API (aucun fichier, défaut).
// - switches mécaniques : échantillons réels (typersguild.com), un son par appui.
// - '10fastfingers' : un échantillon par touche (a-z, espace, retour arrière).

// Identifiants des switches mécaniques (dossiers dans /public/sounds/<id>/).
export const SWITCH_IDS = [
  'alpaca',
  'blackink',
  'bluealps',
  'boxnavy',
  'cream',
  'holypanda',
  'mxblack',
  'mxblue',
  'mxbrown',
  'redink',
  'topre',
  'turquoise',
] as const;

export type SwitchId = (typeof SWITCH_IDS)[number];

export type SoundPackId = 'synth' | SwitchId | '10fastfingers';

export type SoundPackGroup = 'Synthé' | 'Switches mécaniques' | 'Par touche';

export interface SoundPackMeta {
  id: SoundPackId;
  label: string;
  group: SoundPackGroup;
}

// Switches dont le CDN d'origine ne fournit pas les touches spéciales
// (espace/entrée/retour arrière) : on retombe sur le son générique.
export const SWITCHES_WITHOUT_SPECIAL_KEYS = new Set<SoundPackId>(['mxblue']);

const SWITCH_LABELS: Record<SwitchId, string> = {
  alpaca: 'Alpaca',
  blackink: 'Gateron Black Ink',
  bluealps: 'Blue Alps',
  boxnavy: 'Box Navy',
  cream: 'NK Cream',
  holypanda: 'Holy Panda',
  mxblack: 'Cherry MX Black',
  mxblue: 'Cherry MX Blue',
  mxbrown: 'Cherry MX Brown',
  redink: 'Gateron Red Ink',
  topre: 'Topre',
  turquoise: 'Turquoise Tealios',
};

export const SOUND_PACKS: SoundPackMeta[] = [
  { id: 'synth', label: 'Synthé', group: 'Synthé' },
  ...SWITCH_IDS.map((id) => ({ id, label: SWITCH_LABELS[id], group: 'Switches mécaniques' as const })),
  { id: '10fastfingers', label: '10fastfingers', group: 'Par touche' },
];

const VALID_IDS = new Set<string>(SOUND_PACKS.map((p) => p.id));

export function isSoundPackId(value: string): value is SoundPackId {
  return VALID_IDS.has(value);
}
