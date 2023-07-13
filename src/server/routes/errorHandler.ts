import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';
import { BadRequestError, ForbiddenError, RateLimitError, ConflictError } from '../errors';

import { errorToLoggerProps, logger } from '../services/logger';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

const log = logger(__filename);

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  dataDogLogger.error(req, { err, errorStack: err.stack });
  if (err instanceof JsonWebTokenError && err.name === 'TokenExpiredError') return res.status(401).send();
  if (err instanceof ForbiddenError) return res.status(403).send();
  if (err instanceof BadRequestError) return res.status(400).send(err.body);
  if (err instanceof ConflictError) return res.status(409).send({ username: err.body.username });
  if (err instanceof RateLimitError) return res.status(429).send({ message: 'Too many requests' });

  log.error({ props: errorToLoggerProps(err) });
  return res.status(err.body.statusCode).send({ success: false, body: err.body });
};
