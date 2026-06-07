// Sons du test.
//
// Deux familles de sons coexistent :
//  - le pack « synth » : sons synthétisés via la Web Audio API (aucun fichier) ;
//  - les packs à échantillons (switches mécaniques + 10fastfingers) : fichiers
//    MP3 servis depuis /public/sounds, chargés et décodés paresseusement.
//
// Le contexte audio est créé au premier geste utilisateur (première frappe),
// ce qui respecte les politiques d'autoplay des navigateurs.

import {
  type SoundPackId,
  SWITCHES_WITHOUT_SPECIAL_KEYS,
} from './soundPacks.ts';

let ctx: AudioContext | null = null;
let enabled = true;
let pack: SoundPackId = 'synth';
let feedback = false;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
  // Le contexte audio n'est créé qu'à la première lecture (geste utilisateur),
  // ce qui évite l'avertissement « AudioContext was not allowed to start ».
}

export function isSoundEnabled(): boolean {
  return enabled;
}

// -------------------------------------------------------------------------
// Échantillons MP3 : chargement (fetch) + décodage paresseux, le tout mis en
// cache. On prérécupère les octets bruts dès qu'un pack est sélectionné pour
// que la première frappe soit instantanée ; le décodage attend le contexte.
// -------------------------------------------------------------------------

const rawCache = new Map<string, Promise<ArrayBuffer>>();
const bufferCache = new Map<string, AudioBuffer>();
const decoding = new Map<string, Promise<AudioBuffer | null>>();

function prefetch(url: string): void {
  if (!rawCache.has(url)) {
    rawCache.set(
      url,
      fetch(url).then((r) => {
        if (!r.ok) throw new Error(`son introuvable : ${url}`);
        return r.arrayBuffer();
      }),
    );
  }
}

async function getBuffer(url: string): Promise<AudioBuffer | null> {
  const ac = getCtx();
  if (!ac) return null;
  const cached = bufferCache.get(url);
  if (cached) return cached;
  const pending = decoding.get(url);
  if (pending) return pending;

  prefetch(url);
  const job = rawCache
    .get(url)!
    // slice() : decodeAudioData « détache » le tampon, on en décode une copie.
    .then((raw) => ac.decodeAudioData(raw.slice(0)))
    .then((buf) => {
      bufferCache.set(url, buf);
      decoding.delete(url);
      return buf;
    })
    .catch(() => {
      decoding.delete(url);
      return null;
    });
  decoding.set(url, job);
  return job;
}

function playSample(url: string, { volume = 0.4, rate = 1 }: { volume?: number; rate?: number } = {}): void {
  const ac = getCtx();
  if (!ac) return;
  void getBuffer(url).then((buf) => {
    if (!buf) return;
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const gain = ac.createGain();
    gain.gain.value = volume;
    src.connect(gain).connect(ac.destination);
    src.start();
  });
}

// -------------------------------------------------------------------------
// Sélection du pack courant + préchargement.
// -------------------------------------------------------------------------

const FEEDBACK_URLS = ['/sounds/10fastfingers/correct-alt.mp3', '/sounds/10fastfingers/error.mp3'];

function packUrls(id: SoundPackId): string[] {
  if (id === 'synth') return [];
  if (id === '10fastfingers') {
    const keys = 'abcdefghijklmnopqrstuvwxyz'.split('');
    return [...keys, 'space', 'backspace'].map((k) => `/sounds/10fastfingers/keys/${k}.mp3`);
  }
  // pack switch : 5 sons génériques + touches spéciales (sauf exceptions)
  const files = ['GENERIC_R0', 'GENERIC_R1', 'GENERIC_R2', 'GENERIC_R3', 'GENERIC_R4'];
  if (!SWITCHES_WITHOUT_SPECIAL_KEYS.has(id)) files.push('SPACE', 'ENTER', 'BACKSPACE');
  return files.map((f) => `/sounds/${id}/press/${f}.mp3`);
}

export function setSoundPack(id: SoundPackId): void {
  pack = id;
  for (const url of packUrls(id)) prefetch(url); // chauffe le cache
}

export function setFeedbackEnabled(value: boolean): void {
  feedback = value;
  if (value) for (const url of FEEDBACK_URLS) prefetch(url);
}

// -------------------------------------------------------------------------
// Sons synthétisés (pack « synth »).
// -------------------------------------------------------------------------

// Clic de touche : courte impulsion de bruit filtrée → effet « clavier ».
function playKeySynth(): void {
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;
  const dur = 0.028;
  const buffer = ac.createBuffer(1, Math.max(1, Math.ceil(ac.sampleRate * dur)), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length); // bruit décroissant
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 2100;
  bp.Q.value = 0.7;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.connect(bp).connect(gain).connect(ac.destination);
  src.start(now);
  src.stop(now + dur);
}

// Erreur synthétisée : bref grave descendant (pack « synth », feedback désactivé).
export function playError(): void {
  if (!enabled) return;
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  osc.type = 'square';
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.12);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.1, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  osc.connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

// Fin du test : petit arpège ascendant.
export function playFinish(): void {
  if (!enabled) return;
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const t = now + i * 0.1;
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.13, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  });
}

// -------------------------------------------------------------------------
// Son de frappe : route vers le pack courant.
// `key` est la valeur de KeyboardEvent.key (ex. 'a', ' ', 'Backspace').
// -------------------------------------------------------------------------

function randomGeneric(): string {
  return `press/GENERIC_R${Math.floor(Math.random() * 5)}.mp3`;
}

function switchPressFile(id: SoundPackId, key?: string): string {
  const special = (name: string) =>
    SWITCHES_WITHOUT_SPECIAL_KEYS.has(id) ? randomGeneric() : `press/${name}.mp3`;
  if (key === ' ' || key === 'Spacebar') return special('SPACE');
  if (key === 'Enter') return special('ENTER');
  if (key === 'Backspace') return special('BACKSPACE');
  return randomGeneric();
}

function tenFastKeyFile(key?: string): string {
  if (key === ' ' || key === 'Spacebar') return 'space';
  if (key === 'Backspace') return 'backspace';
  if (key && key.length === 1) {
    const c = key.toLowerCase();
    if (c >= 'a' && c <= 'z') return c;
  }
  return 'space'; // repli (chiffres, ponctuation, accents…) — comme 10fastfingers
}

export function playKey(key?: string): void {
  if (!enabled) return;
  if (pack === 'synth') {
    playKeySynth();
    return;
  }
  if (pack === '10fastfingers') {
    playSample(`/sounds/10fastfingers/keys/${tenFastKeyFile(key)}.mp3`, { volume: 0.45 });
    return;
  }
  playSample(`/sounds/${pack}/${switchPressFile(pack, key)}`, { volume: 0.6 });
}

// -------------------------------------------------------------------------
// Feedback type 10fastfingers : son de mot correct (hauteur croissante avec le
// combo) et son d'erreur. Activé par le réglage « feedback ».
// -------------------------------------------------------------------------

let combo = 0;

export function resetCombo(): void {
  combo = 0;
}

// Mot correct : 'correct-alt.mp3' dont le playbackRate monte avec le combo
// (0,4 → 1,6), à l'identique de 10fastfingers.
export function playCorrectFeedback(): void {
  if (!enabled || !feedback) return;
  combo = Math.min(combo + 1, 15);
  const rate = Math.min(0.4 + 0.08 * combo, 1.6);
  playSample('/sounds/10fastfingers/correct-alt.mp3', { volume: 0.4, rate });
}

// Mot erroné : 'error.mp3' et remise à zéro du combo.
export function playWrongFeedback(): void {
  if (!enabled || !feedback) return;
  combo = 0;
  playSample('/sounds/10fastfingers/error.mp3', { volume: 0.4 });
}

export function isFeedbackEnabled(): boolean {
  return feedback;
}
