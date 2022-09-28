import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';
import { SocialAuthError } from '../../shared/errors/SocialAuthError';

import { errorToLoggerProps, logger } from '../../shared/logger';

const log = logger(__filename);

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  if (err instanceof JsonWebTokenError && err.name === 'TokenExpiredError') return res.status(401).send();
  if (err instanceof SocialAuthError) return res.status(420).send();

  log.error({ props: errorToLoggerProps(err) });
  return res.status(400).send({ success: false });
};
