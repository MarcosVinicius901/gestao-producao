import express from 'express';
import cors from 'cors';
import { env } from './src/config/environment.js';
import { migrate } from './src/utils/migrate.js';
import routes from './src/routes/index.js';
import { errorHandler, notFoundHandler } from './src/middlewares/errorHandler.js';

const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: false }));
app.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
// O limite é alto porque as fotos dos produtos viajam junto com os dados.
app.use(express.json({ limit: '25mb' }));
app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);

const start = async () => {
  if (env.autoMigrate) await migrate();
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`API rodando na porta ${env.port}`);
  });
};

start().catch((error) => {
  console.error('Não foi possível iniciar a API:', error.message);
  process.exit(1);
});
