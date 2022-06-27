import { NextFunction, Request, Response } from 'express';

import { errorToLoggerProps, logger } from '../../shared/logger';
import { AdminValidationError, AuthenticationError } from '../errors';

const log = logger(__filename);

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): Response | void {
  if (err instanceof AuthenticationError) {
    log.error('Authentication Failed');
    return res.status(err.statusCode).send({
      message: 'Authentication error',
      details: err.message,
    });
  }
  if (err instanceof AdminValidationError) {
    log.error('Validation Failed');
    return res.status(err.statusCode).send({
      message: 'Validation Failed',
      details: err.message,
    });
  }
  log.error({ props: errorToLoggerProps(err) });
  if (err instanceof Error) {
    return res.status(500).json({
      message: 'Internal Server Error',
    });
  }

  next();
}
