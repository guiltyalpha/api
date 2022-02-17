import express from 'express';
import crypto from 'crypto';
import { sign } from 'jsonwebtoken';

import { getConfig } from '../config';

export const login = express.Router();

login.post('/login', async (req, res, next) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      res.status(401);
      res.send({ success: false });
      return;
    }

    const config = getConfig();

    const hashPassword = crypto
      .createHmac('sha256', config.ADMIN_SECRET)
      .update(password + config.ADMIN_SALT)
      .digest('hex');

    if (hashPassword !== config.ADMIN_PASSWORD || login !== config.ADMIN_LOGIN) {
      res.status(401);
      res.send({ success: false });
      return;
    }

    const token = sign({ login: config.ADMIN_LOGIN }, config.ADMIN_SECRET, { expiresIn: '10m' });

    res.send({ token });
  } catch (err) {
    next(err);
  }
});
