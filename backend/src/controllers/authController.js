import { authService } from '../services/authService.js';
import {
  validateRegister, validateLogin, validateForgot, validateCode,
  validateReset, validateChangePassword, validateProfile,
} from '../validators/authValidator.js';

export const authController = {
  register: async (req, res) => res.status(201).json(await authService.register(validateRegister(req.body))),
  login: async (req, res) => res.json(await authService.login(validateLogin(req.body))),
  forgot: async (req, res) => res.json(await authService.requestResetCode(validateForgot(req.body))),
  verifyCode: async (req, res) => res.json(await authService.verifyResetCode(validateCode(req.body))),
  reset: async (req, res) => res.json(await authService.resetPassword(validateReset(req.body))),
  me: async (req, res) => res.json({ user: await authService.getProfile(req.userId) }),
  updateMe: async (req, res) =>
    res.json({ user: await authService.updateProfile(req.userId, validateProfile(req.body)) }),
  changePassword: async (req, res) =>
    res.json(await authService.changePassword(req.userId, validateChangePassword(req.body))),
  deleteMe: async (req, res) => res.json(await authService.deleteAccount(req.userId)),
};
