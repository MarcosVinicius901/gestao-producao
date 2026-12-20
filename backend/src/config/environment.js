import 'dotenv/config';

const isProduction = process.env.NODE_ENV === 'production';

export const env = {
  isProduction,
  port: Number(process.env.PORT || 3333),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'gestao_producao',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-nao-use-em-producao',
    expiresIn: process.env.JWT_EXPIRES_IN || '12h',
  },
  autoMigrate: (process.env.AUTO_MIGRATE ?? 'true') === 'true',
  resetCodeDebug: !isProduction && (process.env.RESET_CODE_DEBUG ?? 'false') === 'true',
};

if (isProduction && (env.jwt.secret.startsWith('troque-') || env.jwt.secret.length < 32 || env.jwt.secret.startsWith('dev-secret'))) {
  throw new Error('Defina JWT_SECRET no arquivo .env antes de rodar em produção.');
}
