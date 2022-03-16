import express from 'express';

import { generateToken } from '../services/generateToken';

export const login = express.Router();

login.post('/login', (req, res, next) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      res.status(401);
      res.send({ success: false });
      return;
    }

    const token = generateToken(login, password);

    res.send({ token });
  } catch (err) {
    res.status(401);
    res.send({ success: false });
    return;
  }
});
