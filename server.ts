import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import { createApiApp } from './server/app.ts';

const PORT = Number(process.env.PORT) || 3000;

// Local development / standalone Node server. On Netlify the API runs as a
// Netlify Function (netlify/functions/api.ts) and the frontend is served from dist.
async function startStandaloneServer() {
  const app = createApiApp();
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Solanki Hospital server listening on http://0.0.0.0:${PORT}`);
  });
}

void startStandaloneServer();
