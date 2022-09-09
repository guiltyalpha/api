import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { Router } from 'express';
import { dtoValidationMiddleware } from '../middlewares/dtoValidating';

import { getAuthNonce, validSignatureAndGenerateToken } from '../services/auth';
import { ClientAuthDto } from '../types/dto/auth/client';

export const auth = Router();

auth.get('/auth/:wallet/nonce', async (req, res, next) => {
  try {
    const { wallet } = req.params;
    if (!wallet) throw new Error('no wallet');

    const nonce = await getAuthNonce(wallet);
    res.send({ nonce });
  } catch (error) {
    next(error);
  }
});

auth.post('/auth/:wallet/signature', dtoValidationMiddleware(ClientAuthDto), async (req, res, next) => {
  try {
    const { wallet } = req.params;
    if (!wallet) throw new Error('no wallet');

    const token = await validSignatureAndGenerateToken(wallet, req.body.signature);
    res.send({ token });
  } catch (error) {
    next(error);
  }
});
