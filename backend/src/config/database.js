import mysql from 'mysql2/promise';
import { env } from './environment.js';

const { host, port, user, password, database } = env.db;

let pool;

/** Cria o banco de dados caso ainda não exista. */
export const ensureDatabase = async () => {
  const conn = await mysql.createConnection({ host, port, user, password });
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await conn.end();
};

export const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      charset: 'utf8mb4',
      decimalNumbers: true,
      supportBigNumbers: true,
      bigNumberStrings: false,
    });
  }
  return pool;
};

export const query = async (sql, params = []) => {
  const [rows] = await getPool().query(sql, params);
  return rows;
};
