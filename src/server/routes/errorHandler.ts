import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';
import { BadRequestError } from '../../shared/errors/BadRequestError';
import { SocialConnectionError } from '../../shared/errors/SocialConnectionError';

import { errorToLoggerProps, logger } from '../../shared/logger';

const log = logger(__filename);

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  if (err instanceof JsonWebTokenError && err.name === 'TokenExpiredError') return res.status(401).send();
  if (err instanceof BadRequestError) return res.status(400).send(err.body);
  if (err instanceof SocialConnectionError) return res.status(409).send({ username: err.username });

  log.error({ props: errorToLoggerProps(err) });
  return res.status(400).send({ success: false });
};
