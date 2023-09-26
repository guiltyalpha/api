import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';
import {
  BadRequestError,
  ForbiddenError,
  RateLimitError,
  ConflictError,
  UnauthorizedError,
  UnauthorizedErrorKeys,
  ConflictErrorKeys,
  InternalServerError,
  InternalServerErrorKeys,
} from '../errors';

import { errorToLoggerProps, logger } from '../services/logger';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

const log = logger(__filename);

const ignoredRoutes = ['/loyalty-tasks/:loyaltyTaskId/checkTask'];

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  console.log(Object.keys(err));

  if (ignoredRoutes.includes(req.route.path)) {
    return res.status(400).send({ ...err.body });
  }
  if (err.response && (err.response.status === 429 || err.response.status === 403)) {
    dataDogLogger.error(req, {
      err,
      errorStack: err.stack,
      errorKeys: Object.keys(err),
      countErrorKeys: Object.keys(err).length,
      typeofError: typeof err,
      response: err.body,
    });
  } else if (isHandledError(err)) {
    dataDogLogger.warn(req, {
      err,
      errorStack: err.stack,
      errorKeys: Object.keys(err),
      countErrorKeys: Object.keys(err).length,
      typeofError: typeof err,
      response: err.body,
    });
  } else {
    dataDogLogger.error(req, {
      err,
      errorStack: err.stack,
      errorKeys: Object.keys(err),
      countErrorKeys: Object.keys(err).length,
      response: err.body,
    });
  }

  if (err instanceof JsonWebTokenError && err.name === 'TokenExpiredError') {
    err = new UnauthorizedError(UnauthorizedErrorKeys.InvalidSignature);
  }

  if (err.code && err.code === 23505) {
    err = new ConflictError(ConflictErrorKeys.AccountAlreadyExists);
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

  err = new InternalServerError(InternalServerErrorKeys.Default);
  return res.status(err.body.statusCode).send({ success: false, ...err.body });
};

function isHandledError(err): boolean {
  if (
    (err.body && err.body.statusCode == 409) ||
    (err.body && err.body.statusCode == 401) ||
    (err.body && err.body.statusCode == 403) ||
    (err.body && err.body.statusCode == 404) ||
    (err.body && err.body.statusCode == 400) ||
    err.code ||
    err.name
  ) {
    return true;
  }
  return false;
}
