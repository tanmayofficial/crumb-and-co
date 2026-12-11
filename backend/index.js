import { createApiApp } from './app.js';
import { loadServerEnv } from './config/env.js';

const env = loadServerEnv();
const app = createApiApp();
const listenPort = process.env.PORT ? env.port : env.apiPort;

app.listen(listenPort, '0.0.0.0', () => {
  console.log(`Crumb & Co. API server listening on http://0.0.0.0:${listenPort}`);
});
