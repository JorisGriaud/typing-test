import type { ActivityResponse, Duration, ResultPayload, TestResult } from '../types.ts';

// Base de l'API : chemin relatif → proxy Vite en dev, proxy nginx en prod.
const BASE = '/api';

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Erreur API ${res.status} : ${text || res.statusText}`);
  }
  // 204/contenu vide possible sur DELETE.
  const body = await res.text();
  return (body ? JSON.parse(body) : undefined) as T;
}

// Enregistre un résultat. Renvoie la ligne créée.
export function saveResult(payload: ResultPayload): Promise<TestResult> {
  return http<TestResult>('/results', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Historique personnel d'un pseudo.
export function fetchHistory(pseudo: string, limit = 50): Promise<TestResult[]> {
  const q = new URLSearchParams({ pseudo, limit: String(limit) });
  return http<TestResult[]>(`/results?${q.toString()}`);
}

// Efface l'historique d'un pseudo.
export function clearHistory(pseudo: string): Promise<{ deleted: number }> {
  const q = new URLSearchParams({ pseudo });
  return http<{ deleted: number }>(`/results?${q.toString()}`, { method: 'DELETE' });
}

// Classement global (meilleur score par pseudo) pour une durée.
export function fetchLeaderboard(durationSec: Duration, limit = 10): Promise<TestResult[]> {
  const q = new URLSearchParams({ durationSec: String(durationSec), limit: String(limit) });
  return http<TestResult[]>(`/leaderboard?${q.toString()}`);
}

// « Tests effectués » : pseudos les plus actifs + total.
export function fetchActivity(limit = 10): Promise<ActivityResponse> {
  const q = new URLSearchParams({ limit: String(limit) });
  return http<ActivityResponse>(`/active?${q.toString()}`);
}
