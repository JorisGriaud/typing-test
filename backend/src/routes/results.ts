import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { db, rowToDto, type ResultRow } from '../db.js';

const DURATIONS = [15, 30, 60, 120];

// Requêtes préparées (réutilisées à chaque appel).
const insertStmt = db.prepare(`
  INSERT INTO results
    (id, pseudo, date, duration_sec, wpm, cpm, keystrokes, correct_words, wrong_words, accuracy)
  VALUES
    (@id, @pseudo, @date, @duration_sec, @wpm, @cpm, @keystrokes, @correct_words, @wrong_words, @accuracy)
`);

const historyStmt = db.prepare(`
  SELECT * FROM results WHERE pseudo = ? ORDER BY date DESC LIMIT ?
`);

const deleteStmt = db.prepare(`DELETE FROM results WHERE pseudo = ?`);

// Pseudos les plus actifs (nombre de tests réalisés).
const activeStmt = db.prepare(`
  SELECT pseudo, COUNT(*) AS count, MAX(date) AS last
  FROM results
  GROUP BY pseudo
  ORDER BY count DESC, last DESC
  LIMIT ?
`);

// Nombre total de tests réalisés (toutes durées confondues).
const totalStmt = db.prepare(`SELECT COUNT(*) AS total FROM results`);

// Meilleur score (MPM max) par pseudo pour une durée donnée.
const leaderboardStmt = db.prepare(`
  SELECT r.*
  FROM results r
  JOIN (
    SELECT pseudo, MAX(wpm) AS maxwpm
    FROM results
    WHERE duration_sec = ?
    GROUP BY pseudo
  ) b ON r.pseudo = b.pseudo AND r.wpm = b.maxwpm AND r.duration_sec = ?
  GROUP BY r.pseudo
  ORDER BY r.wpm DESC, r.accuracy DESC
  LIMIT ?
`);

interface PostBody {
  pseudo: string;
  durationSec: number;
  wpm: number;
  cpm: number;
  keystrokes: number;
  correctWords: number;
  wrongWords: number;
  accuracy: number;
}

const postSchema = {
  body: {
    type: 'object',
    required: [
      'pseudo', 'durationSec', 'wpm', 'cpm',
      'keystrokes', 'correctWords', 'wrongWords', 'accuracy',
    ],
    additionalProperties: false,
    properties: {
      pseudo: { type: 'string', minLength: 1, maxLength: 30 },
      durationSec: { type: 'integer', enum: DURATIONS },
      wpm: { type: 'number', minimum: 0, maximum: 100000 },
      cpm: { type: 'number', minimum: 0, maximum: 100000 },
      keystrokes: { type: 'integer', minimum: 0, maximum: 1000000 },
      correctWords: { type: 'integer', minimum: 0, maximum: 1000000 },
      wrongWords: { type: 'integer', minimum: 0, maximum: 1000000 },
      accuracy: { type: 'number', minimum: 0, maximum: 100 },
    },
  },
};

export async function resultsRoutes(app: FastifyInstance) {
  // Enregistrer un résultat.
  app.post<{ Body: PostBody }>('/results', { schema: postSchema }, async (req, reply) => {
    const b = req.body;
    const pseudo = b.pseudo.trim();
    if (pseudo.length === 0) {
      return reply.code(400).send({ error: 'Pseudo vide.' });
    }

    const row: ResultRow = {
      id: randomUUID(),
      pseudo,
      date: Date.now(),
      duration_sec: b.durationSec,
      wpm: b.wpm,
      cpm: b.cpm,
      keystrokes: b.keystrokes,
      correct_words: b.correctWords,
      wrong_words: b.wrongWords,
      accuracy: b.accuracy,
    };
    insertStmt.run(row);
    return reply.code(201).send(rowToDto(row));
  });

  // Historique personnel (filtré par pseudo).
  app.get<{ Querystring: { pseudo?: string; limit?: string } }>('/results', async (req, reply) => {
    const pseudo = (req.query.pseudo ?? '').trim();
    if (!pseudo) return reply.code(400).send({ error: 'Paramètre "pseudo" requis.' });
    const limit = clampInt(req.query.limit, 50, 1, 200);
    const rows = historyStmt.all(pseudo, limit) as ResultRow[];
    return rows.map(rowToDto);
  });

  // Effacer l'historique d'un pseudo.
  app.delete<{ Querystring: { pseudo?: string } }>('/results', async (req, reply) => {
    const pseudo = (req.query.pseudo ?? '').trim();
    if (!pseudo) return reply.code(400).send({ error: 'Paramètre "pseudo" requis.' });
    const info = deleteStmt.run(pseudo);
    return { deleted: info.changes };
  });

  // Classement global : meilleur score par pseudo pour une durée.
  app.get<{ Querystring: { durationSec?: string; limit?: string } }>('/leaderboard', async (req) => {
    let durationSec = clampInt(req.query.durationSec, 60, 15, 120);
    if (!DURATIONS.includes(durationSec)) durationSec = 60;
    const limit = clampInt(req.query.limit, 10, 1, 100);
    const rows = leaderboardStmt.all(durationSec, durationSec, limit) as ResultRow[];
    return rows.map(rowToDto);
  });

  // Pseudos les plus actifs + total de tests (« Tests effectués »).
  app.get<{ Querystring: { limit?: string } }>('/active', async (req) => {
    const limit = clampInt(req.query.limit, 10, 1, 100);
    const rows = activeStmt.all(limit) as Array<{ pseudo: string; count: number; last: number }>;
    const total = (totalStmt.get() as { total: number }).total;
    return {
      total,
      entries: rows.map((r) => ({ pseudo: r.pseudo, count: r.count, last: r.last })),
    };
  });

  // Sonde de santé (utilisée par le conteneur).
  app.get('/health', async () => ({ status: 'ok' }));
}

function clampInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const n = Number.parseInt(raw ?? '', 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
