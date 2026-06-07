// Corpus de mots français courants pour le test de frappe.
// Inclut volontairement des mots accentués (é, è, à, ç, ê, ô, û…) pour
// exercer la saisie réelle. La liste est mélangée à chaque test.
//
// Le corpus de référence (extrait de 10fastfingers) est servi statiquement
// dans /fr.json et chargé à l'exécution via loadCorpus(). Les listes RAW
// ci-dessous servent de repli intégré au bundle tant que /fr.json n'est pas
// chargé, ou s'il est indisponible (hors-ligne, erreur réseau).
import type { Mode } from '../types.ts';

const RAW: string[] = [
  // Mots outils très fréquents
  'le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'au', 'aux',
  'et', 'ou', 'mais', 'donc', 'or', 'ni', 'car', 'que', 'qui', 'quoi',
  'dont', 'où', 'si', 'ne', 'pas', 'plus', 'moins', 'très', 'trop', 'peu',
  'je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'me',
  'te', 'se', 'lui', 'leur', 'mon', 'ton', 'son', 'ma', 'ta', 'sa',
  'mes', 'tes', 'ses', 'notre', 'votre', 'leurs', 'ce', 'cet', 'cette', 'ces',
  'dans', 'sur', 'sous', 'avec', 'sans', 'pour', 'par', 'vers', 'chez', 'entre',
  'avant', 'après', 'pendant', 'depuis', 'jusque', 'contre', 'selon', 'malgré', 'parmi', 'autour',

  // Verbes courants (infinitifs et formes fréquentes)
  'être', 'avoir', 'faire', 'dire', 'aller', 'voir', 'savoir', 'pouvoir', 'vouloir', 'venir',
  'devoir', 'prendre', 'donner', 'trouver', 'parler', 'aimer', 'passer', 'mettre', 'penser', 'rester',
  'tenir', 'porter', 'montrer', 'continuer', 'arriver', 'sembler', 'rendre', 'entendre', 'demander', 'comprendre',
  'attendre', 'rappeler', 'connaître', 'paraître', 'suivre', 'écrire', 'lire', 'vivre', 'devenir', 'revenir',
  'est', 'sont', 'était', 'sera', 'fait', 'dit', 'va', 'voit', 'sait', 'peut',
  'veut', 'vient', 'doit', 'prend', 'donne', 'trouve', 'parle', 'aime', 'passe', 'reste',

  // Noms communs
  'temps', 'jour', 'année', 'homme', 'femme', 'enfant', 'monde', 'pays', 'ville', 'maison',
  'partie', 'place', 'main', 'chose', 'cas', 'point', 'gouvernement', 'travail', 'eau', 'vie',
  'mot', 'numéro', 'groupe', 'problème', 'fait', 'question', 'idée', 'histoire', 'exemple', 'famille',
  'tête', 'côté', 'matin', 'soir', 'nuit', 'heure', 'minute', 'semaine', 'mois', 'siècle',
  'route', 'rue', 'porte', 'fenêtre', 'table', 'chaise', 'livre', 'papier', 'lettre', 'image',
  'pied', 'oeil', 'coeur', 'corps', 'esprit', 'force', 'pouvoir', 'raison', 'effet', 'cause',
  'pierre', 'arbre', 'fleur', 'forêt', 'champ', 'mer', 'ciel', 'soleil', 'lune', 'étoile',
  'argent', 'prix', 'nombre', 'ordre', 'service', 'société', 'école', 'élève', 'classe', 'cours',

  // Adjectifs courants
  'grand', 'petit', 'bon', 'mauvais', 'beau', 'joli', 'jeune', 'vieux', 'nouveau', 'premier',
  'dernier', 'long', 'court', 'haut', 'bas', 'large', 'plein', 'vide', 'fort', 'faible',
  'vrai', 'faux', 'certain', 'sûr', 'possible', 'difficile', 'facile', 'important', 'général', 'public',
  'national', 'social', 'humain', 'entier', 'seul', 'même', 'autre', 'tel', 'propre', 'simple',
  'clair', 'noir', 'blanc', 'rouge', 'bleu', 'vert', 'chaud', 'froid', 'doux', 'dur',
  'heureux', 'content', 'triste', 'rapide', 'lent', 'lourd', 'léger', 'cher', 'gratuit', 'libre',

  // Adverbes et expressions
  'bien', 'mal', 'mieux', 'aussi', 'encore', 'déjà', 'toujours', 'jamais', 'souvent', 'parfois',
  'ici', 'là', 'partout', 'ailleurs', 'dehors', 'dedans', 'devant', 'derrière', 'ensemble', 'seulement',
  'beaucoup', 'assez', 'presque', 'vraiment', 'surtout', 'enfin', 'alors', 'ainsi', 'pourtant', 'cependant',
  'aujourd', 'demain', 'hier', 'maintenant', 'bientôt', 'tard', 'tôt', 'vite', 'lentement', 'doucement',

  // Mots avec accents et particularités orthographiques
  'élève', 'français', 'préféré', 'décembre', 'février', 'généralement', 'évidemment', 'réellement', 'précédent', 'différent',
  'intérêt', 'problème', 'système', 'modèle', 'mystère', 'caractère', 'pétrole', 'théâtre', 'fenêtre', 'ancêtre',
  'goût', 'coût', 'août', 'sûreté', 'flûte', 'bûche', 'mûr', 'piqûre', 'âme', 'château',
  'gâteau', 'pâte', 'hôpital', 'hôtel', 'côte', 'rôle', 'drôle', 'pôle', 'symptôme', 'diplôme',
  'noël', 'maïs', 'naïf', 'égoïste', 'héroïne', 'ambiguïté', 'aiguë', 'cigüe', 'coïncidence', 'caraïbe',
  'leçon', 'façon', 'garçon', 'français', 'reçu', 'aperçu', 'soupçon', 'maçon', 'glaçon', 'rançon',
  'créer', 'étudier', 'décider', 'préférer', 'espérer', 'répéter', 'célébrer', 'considérer', 'régler', 'protéger',
  'achète', 'promène', 'amène', 'lève', 'mène', 'pèse', 'cède', 'gère', 'espère', 'révèle',

  // Nombres et divers
  'zéro', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
  'cent', 'mille', 'million', 'premier', 'second', 'moitié', 'tiers', 'quart', 'double', 'simple',
  'couleur', 'musique', 'danse', 'cuisine', 'voyage', 'nature', 'animal', 'oiseau', 'poisson', 'cheval',
  'voiture', 'avion', 'train', 'bateau', 'vélo', 'moteur', 'machine', 'écran', 'clavier', 'souris',
  'lumière', 'ombre', 'bruit', 'silence', 'parole', 'langue', 'phrase', 'sens', 'mémoire', 'rêve',
];

// Déduplique : certains mots appartiennent à plusieurs catégories ci-dessus.
export const WORDS: string[] = Array.from(new Set(RAW));

// Niveau « Avancé » : mots plus longs, plus rares, davantage accentués.
const RAW_ADVANCED: string[] = [
  'absolument', 'administration', 'apparemment', 'approximativement', 'architecture', 'augmentation',
  'caractéristique', 'circonstance', 'collaboration', 'communication', 'comportement', 'compréhension',
  'concentration', 'configuration', 'connaissance', 'conséquence', 'considérable', 'constamment',
  'contemporain', 'contradiction', 'correspondance', 'définitivement', 'démocratie', 'démonstration',
  'développement', 'différenciation', 'disponibilité', 'dysfonctionnement', 'effectivement', 'efficacité',
  'électronique', 'encyclopédie', 'enthousiasme', 'environnement', 'épanouissement', 'établissement',
  'éventuellement', 'exceptionnel', 'expérimentation', 'extraordinaire', 'fonctionnement', 'généralisation',
  'gouvernemental', 'hebdomadaire', 'identification', 'immédiatement', 'incompréhensible', 'indépendance',
  'indispensable', 'infrastructure', 'intelligence', 'interprétation', 'investissement', 'manifestation',
  'mathématiques', 'multiplication', 'naturellement', 'néanmoins', 'organisation', 'particulièrement',
  'personnalité', 'phénoménologie', 'philosophie', 'pratiquement', 'précédemment', 'prédominance',
  'principalement', 'professionnel', 'progressivement', 'psychologique', 'qualification', 'questionnaire',
  'réciproquement', 'reconnaissance', 'recommandation', 'régulièrement', 'remarquablement', 'représentation',
  'responsabilité', 'simultanément', 'spécialisation', 'spécifiquement', 'statistiquement', 'subséquemment',
  'suffisamment', 'supplémentaire', 'systématiquement', 'télécommunication', 'température', 'théoriquement',
  'transformation', 'universitaire', 'vraisemblablement', 'accélérer', 'aboutissement', 'accompagnement',
  'achèvement', 'acquérir', 'aéroport', 'allègement', 'ambiguïté', 'apercevoir', 'appartenance',
  'assurément', 'atmosphère', 'bouleversement', 'chaleureux', 'chronologique', 'cohérence', 'compétence',
  'complémentaire', 'concrètement', 'conférence', 'délibérément', 'désormais', 'écologique', 'élaboration',
  'éloquence', 'émerveillement', 'épidémie', 'équivalent', 'éventualité', 'exagération', 'expérience',
  'extrêmement', 'généreusement', 'hétérogène', 'hypothèse', 'incohérence', 'inévitablement', 'intègre',
  'irrémédiable', 'légèrement', 'météorologie', 'négligeable', 'obscurément', 'pérenniser', 'persévérance',
  'précisément', 'prééminence', 'préoccupation', 'récemment', 'référence', 'séquence', 'sérénité',
  'spécifique', 'stratégie', 'succès', 'téléphérique', 'théâtral', 'ultérieurement', 'vénérable',
];

export const WORDS_ADVANCED: string[] = Array.from(new Set(RAW_ADVANCED));

// Corpus actif : initialisé au repli intégré, puis remplacé par le corpus
// distant (/fr.json) une fois loadCorpus() résolu.
let activeBasic: string[] = WORDS;
let activeAdvanced: string[] = WORDS_ADVANCED;

interface CorpusFile {
  basic?: string[];
  advanced?: string[];
}

// Nettoie un corpus chargé :
//  - découpe les entrées multi-mots (ex. « parce que ») en mots séparés, car
//    l'espace sert de validation dans le moteur ;
//  - remplace les ligatures non tapables au clavier (œ, æ) ;
//  - retire les vides et déduplique.
function sanitize(list: string[]): string[] {
  const out: string[] = [];
  for (const entry of list) {
    const cleaned = entry
      .replace(/œ/g, 'oe')
      .replace(/Œ/g, 'OE')
      .replace(/æ/g, 'ae')
      .replace(/Æ/g, 'AE');
    for (const word of cleaned.split(/\s+/)) {
      const trimmed = word.trim();
      if (trimmed) out.push(trimmed);
    }
  }
  return Array.from(new Set(out));
}

let corpusPromise: Promise<void> | null = null;

// Charge une seule fois le corpus français servi statiquement dans /fr.json
// (extrait de 10fastfingers : ~200 mots « normal », ~1000 mots « avancé »).
// En cas d'échec, le corpus de repli est conservé. Ne rejette jamais.
export function loadCorpus(): Promise<void> {
  if (corpusPromise) return corpusPromise;
  corpusPromise = fetch('/fr.json', { cache: 'force-cache' })
    .then((res) => {
      if (!res.ok) throw new Error(`fr.json: HTTP ${res.status}`);
      return res.json() as Promise<CorpusFile>;
    })
    .then((data) => {
      if (Array.isArray(data.basic) && data.basic.length > 0) {
        activeBasic = sanitize(data.basic);
      }
      if (Array.isArray(data.advanced) && data.advanced.length > 0) {
        activeAdvanced = sanitize(data.advanced);
      }
    })
    .catch((err) => {
      console.warn('[corpus] Corpus distant indisponible, repli local utilisé.', err);
    });
  return corpusPromise;
}

export function wordsFor(mode: Mode): string[] {
  return mode === 'avance' ? activeAdvanced : activeBasic;
}
