import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';
import { AuthenticationError } from '../../shared/errors';
import { BadRequestError } from '../../shared/errors/BadRequestError';
import { ForbiddenError } from '../../shared/errors/ForbiddenError';
import { RateLimitError } from '../../shared/errors/RateLimitError';
import { SocialConnectionError } from '../../shared/errors/SocialConnectionError';

import { errorToLoggerProps, logger } from '../../shared/logger';

const log = logger(__filename);

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  console.log('========')
  console.log(err);
  if (err instanceof JsonWebTokenError && err.name === 'TokenExpiredError') return res.status(401).send();
  if (err instanceof AuthenticationError) return res.status(401).send();
  if (err instanceof ForbiddenError) return res.status(403).send();
  if (err instanceof BadRequestError) return res.status(400).send(err.body);
  if (err instanceof SocialConnectionError) return res.status(409).send({ username: err.username });
  if (err instanceof RateLimitError) return res.status(429).send({ message: 'Too many requests' });

  log.error({ props: errorToLoggerProps(err) });
  return res.status(400).send({ success: false });
};
