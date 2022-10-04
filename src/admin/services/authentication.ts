import { Request } from 'express';
import { verify } from 'jsonwebtoken';

import { getConfig } from '../config';
import { AuthenticationError } from '../../shared/errors';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function expressAuthentication(req: Request, securityName: string, scopes?: string[]) {
  return new Promise((resolve, reject) => {
    try {
      const token = req.headers.authorization?.split(' ')[1];

      if (!token) {
        return reject(new AuthenticationError('authorization header is required'));
      }

      const { ADMIN_SECRET, ADMIN_LOGIN } = getConfig();

      const payload = verify(token, ADMIN_SECRET) as { login: string };

      if (payload.login !== ADMIN_LOGIN) throw new Error();

      return resolve({});
    } catch (err) {
      return reject(new AuthenticationError(err.message));
    }
  });
}
