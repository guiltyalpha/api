import { ValidationError } from 'class-validator';
import { NextFunction, Request, Response } from 'express';
import { ValidateError } from 'tsoa';

import { getConfig } from '../config';
import { logger } from '../../shared/logger';
import { AuthenticationError, OriginError } from '../../shared/errors';

const { ANALYTICS_NODE_ENV } = getConfig();

const log = logger(__filename);
export function errorHandler(err, _req: Request, res: Response, next: NextFunction): Response | void {
  let statusCode;
  let response;
  switch (true) {
    case err instanceof AuthenticationError:
      log.error(`Authentication Failed: ${err.message}`);
      statusCode = 401;
      response = responseHandler('Authentication error', err.message);
      break;

    case err instanceof OriginError:
      log.error(`OriginError Failed: ${err.message}`);
      statusCode = 400;
      response = responseHandler('OriginError', err.message);
      break;

    case err instanceof ValidateError:
    case err instanceof ValidationError:
      log.error(`Validation Failed: ${err.fields ? JSON.stringify(err.fields) : err.toString()}`);
      statusCode = 400;
      response = responseHandler('Validation Failed', err.fields || err.toString());
      break;

    default:
      log.error(`Internal Server Error: ${err.name} - ${err.message}`);
      statusCode = 500;
      response = responseHandler('Internal Server Error', err.message);
      break;
  }

  return res.status(statusCode).send(response);
}

function responseHandler(message: string, details: string) {
  if (ANALYTICS_NODE_ENV !== 'PROD')
    return {
      message,
      details,
    };

  return {
    message,
  };
}
