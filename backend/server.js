import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApiApp } from './app.js';
import { loadServerEnv } from './config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const env = loadServerEnv();
  const app = createApiApp();

  if (env.nodeEnv !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.resolve(__dirname, '../frontend/vite.config.js'),
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      plugins: [
        {
          name: 'silence-disabled-hmr-ws',
          enforce: 'post',
          transform(code, id) {
            if (id.endsWith('/vite/dist/client/client.mjs')) {
              return code
                .replace('console.debug("[vite] connecting...");', '')
                .replace('transport.connect(createHMRHandler(handleMessage));', '');
            }
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '../dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
        return;
      }
      res.status(404).send('Client build not found. Run npm run build first.');
    });
  }

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`Crumb & Co. full-stack server running on http://localhost:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Crumb & Co. server:', error);
  process.exit(1);
});
