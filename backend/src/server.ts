import Fastify from 'fastify';
import cors from '@fastify/cors';
import { resultsRoutes } from './routes/results.js';

const app = Fastify({
  logger: { level: process.env.LOG_LEVEL ?? 'info' },
});

// CORS : utile en dev (Vite sur :5173 → API sur :3000). En prod, nginx
// sert le front et proxifie /api sur la même origine.
await app.register(cors, { origin: true });

await app.register(resultsRoutes, { prefix: '/api' });

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
