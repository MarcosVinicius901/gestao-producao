import { syncService } from '../services/syncService.js';
import { validatePush, validatePull } from '../validators/syncValidator.js';

export const syncController = {
  push: async (req, res) => res.json(await syncService.push(req.userId, validatePush(req.body))),
  pull: async (req, res) => {
    const { since } = validatePull(req.query);
    res.json(await syncService.pull(req.userId, since));
  },
};
