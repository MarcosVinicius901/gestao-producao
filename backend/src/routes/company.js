import { Router } from 'express';
import { query } from '../config/database.js';
import { requireAuth } from '../middlewares/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';

const router = Router();
router.use(requireAuth);
router.get('/', asyncHandler(async (req, res) => {
  const since = Number(req.query.since);
  if (Number.isSafeInteger(since) && since >= 0) {
    const [meta] = await query('SELECT revision FROM company_state WHERE user_id = ?', [req.userId]);
    if ((meta?.revision ?? 0) === since) return res.json({ revision: since });
  }
  const [row] = await query('SELECT revision, payload FROM company_state WHERE user_id = ?', [req.userId]);
  res.json(row || { revision: 0, payload: null });
}));

// Uma venda e sua baixa no estoque são gravadas na mesma operação.
router.put('/', asyncHandler(async (req, res) => {
  const { revision, payload } = req.body;
  const lists = ['items', 'people', 'sales', 'history', 'production', 'entries'];
  const named = x => typeof x?.name === 'string' && x.name.trim().length > 0;
  if (!Number.isSafeInteger(revision) || revision < 0 ||
      !lists.every(key => Array.isArray(payload?.[key])) ||
      !payload.settings || typeof payload.settings !== 'object' ||
      Array.isArray(payload.settings) ||
      Object.keys(payload.settings).some(k =>
        !['94', '95', '96', '97', 'size', 'Mais contraste', 'avatar', 'logo', 'address'].includes(k) && !/^task\d+$/.test(k)) ||
      ['94', '95', '96', '97'].some(k => k in payload.settings &&
        (!Array.isArray(payload.settings[k]) || payload.settings[k].some(v => typeof v !== 'string'))) ||
      payload.people.some(x => !named(x)) ||
      payload.history.some(v => typeof v !== 'string') ||
      payload.production.some(x => typeof x?.summary !== 'string' || typeof x.day !== 'string') ||
      payload.entries.some(x => !named(x) || !Number.isFinite(x.amount)) ||
      new Set(payload.items.map(x => x?.id)).size !== payload.items.length ||
      payload.items.some(x => !named(x) || !Number.isSafeInteger(x.id) ||
        ![x.qty, x.min, x.price, x.cost].every(n => Number.isFinite(n) && n >= 0)) ||
      payload.sales.some(x => !Array.isArray(x?.cart) || !x.cart.length ||
        x.cart.some(i => !named(i) || !Number.isFinite(i.count) || i.count <= 0 || !Number.isFinite(i.price) || !Number.isFinite(i.cost)))) {
    throw new AppError('Confira os dados da empresa.', 422, 'INVALID_STATE');
  }
  const data = JSON.stringify(payload);
  if (Buffer.byteLength(data) > 10 * 1024 * 1024)
    throw new AppError('Limite de 10 MB por empresa. Reduza as fotos.', 413, 'STATE_LIMIT');
  if (revision === 0) {
    try {
      await query('INSERT INTO company_state (user_id, revision, payload) VALUES (?, 1, ?)', [req.userId, data]);
      return res.json({ revision: 1 });
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY') throw error;
    }
  } else {
    const result = await query(
      'UPDATE company_state SET payload = ?, revision = revision + 1 WHERE user_id = ? AND revision = ?',
      [data, req.userId, revision]);
    if (result.affectedRows) return res.json({ revision: revision + 1 });
  }
  throw new AppError('Dados alterados em outra sessão. Recarregue para continuar.', 409, 'CONFLICT');
}));
export default router;
