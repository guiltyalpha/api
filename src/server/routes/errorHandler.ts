import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';
import { AuthenticationError, BadRequestError, ForbiddenError, SocialConnectionError, RateLimitError } from '../errors';

import { errorToLoggerProps, logger } from '../services/logger';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

const log = logger(__filename);

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  console.log('--------------');
  console.log(err.body);

  dataDogLogger.error(req, { err, errorStack: err.stack });
  if (err instanceof JsonWebTokenError && err.name === 'TokenExpiredError') return res.status(401).send();
  if (err instanceof AuthenticationError) return res.status(401).send();
  if (err instanceof ForbiddenError) return res.status(403).send();
  if (err instanceof BadRequestError) return res.status(400).send(err.body);
  if (err instanceof SocialConnectionError) return res.status(409).send({ username: err.username });
  if (err instanceof RateLimitError) return res.status(429).send({ message: 'Too many requests' });

  log.error({ props: errorToLoggerProps(err) });
  return res.status(400).send({ success: false });
};
