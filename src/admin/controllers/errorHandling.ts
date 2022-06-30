import { NextFunction, Request, Response } from 'express';
import { ValidateError } from 'tsoa';

import { errorToLoggerProps, logger } from '../../shared/logger';
import { getConfig } from '../config';
import { AdminValidationError, AuthenticationError } from '../errors';

const log = logger(__filename);
const { ADMIN_NODE_ENV } = getConfig();

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): Response | void {
  if (err instanceof AuthenticationError) {
    log.error('Authentication Failed');
    return res.status(err.statusCode).send(responseHandler('Authentication error', err.message));
  }

  if (err instanceof AdminValidationError) {
    log.error('Validation Failed');
    return res.status(err.statusCode).send(responseHandler('Validation Faile', err.message));
  }
  if (err instanceof ValidateError) {
    log.error('Validation Failed');
    return res.status(400).send(responseHandler('Validation Faile', JSON.stringify(err.fields)));
  }

  log.error(`${err.name} - ${err.message}`);
  return res.status(500).send(responseHandler('Internal Server Error', err.message));
}

function responseHandler(message: string, details: string) {
  if (ADMIN_NODE_ENV === 'PROD')
    return {
      message,
    };

  return {
    message,
    details,
  };
}
