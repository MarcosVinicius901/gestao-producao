import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';

export const signToken = (payload, expiresIn = env.jwt.expiresIn) =>
  jwt.sign(payload, env.jwt.secret, { expiresIn });

export const verifyToken = (token) => jwt.verify(token, env.jwt.secret);
