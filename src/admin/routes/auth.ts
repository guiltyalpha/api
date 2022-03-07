import { verify } from 'jsonwebtoken';
import { getConfig } from '../config';

export const auth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      res.status(401);
      res.end();
      return;
    }

    const { ADMIN_SECRET, ADMIN_LOGIN } = getConfig();

    const payload = verify(token, ADMIN_SECRET) as { login: string };

    if (payload.login !== ADMIN_LOGIN) throw new Error();

    next();
  } catch (err) {
    console.log(err);
    res.status(401);
    res.end();
    return;
  }
};
