import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';
import {
  BadRequestError,
  ForbiddenError,
  RateLimitError,
  ConflictError,
  UnauthorizedError,
  UnauthorizedErrorKeys,
} from '../errors';

import { errorToLoggerProps, logger } from '../services/logger';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

const log = logger(__filename);

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  dataDogLogger.error(req, { err, errorStack: err.stack });
  if (err instanceof JsonWebTokenError && err.name === 'TokenExpiredError') {
    err = new UnauthorizedError(UnauthorizedErrorKeys.InvalidSignature);
  }

  if (
    err instanceof UnauthorizedError ||
    err instanceof ForbiddenError ||
    err instanceof BadRequestError ||
    err instanceof ConflictError
    // err instanceof RateLimitError
  ) {
    return res.status(err.body.statusCode).send({ success: 'false', ...err.body });
  }

  // TODO: ask front end to check if we use message in conditions
  if (err instanceof RateLimitError)
    return res.status(429).send({ message: 'Too many requests', success: 'false', ...err.body });

  log.error({ props: errorToLoggerProps(err) });
  return res.status(400).send({ success: false });
};
