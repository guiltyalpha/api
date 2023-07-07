import { ValidationError } from 'class-validator';
import { NextFunction, Request, Response } from 'express';
import { ValidateError } from 'tsoa';

import { logger } from '../services/logger';
import { getConfig } from '../config';
import { WrongParameterError, WhitelistingError } from '../errors';
import { AuthenticationError } from '../errors';
import { Logger } from '../helpers/dataDogLogger';
const dataDogLogger = new Logger();

const log = logger(__filename);
const { ADMIN_NODE_ENV } = getConfig();

export function errorHandler(err, _req: Request, res: Response, next: NextFunction): Response | void {
  dataDogLogger.error(_req, { err, errorStack: err.stack });
  let statusCode;
  let response;
  switch (true) {
    case err instanceof AuthenticationError:
      log.error(`Authentication Failed: ${err.message}`);
      statusCode = 401;
      response = responseHandler('Authentication error', err.message);
      break;

    case err instanceof ValidateError:
    case err instanceof ValidationError:
      // eslint-disable-next-line no-case-declarations
      const errMessage = err.fields
        ? Object.keys(err.fields).reduce((previousValue, key) => previousValue + err.fields[key].message, '')
        : err.toString();
      log.error(`Validation Failed: ${errMessage}`);
      statusCode = 400;
      response = responseHandler('Validation Failed', errMessage);
      break;

    case err instanceof WrongParameterError:
      log.error(`Wrong parameter: ${err.message}`);
      statusCode = 400;
      response = responseHandler('Bad request', err.message);
      break;

    case err instanceof WhitelistingError:
      log.error(`Whitelisting Validation Failed: ${err.message}`);
      statusCode = 400;
      response = responseHandler('Bad request, Whitelisting Error', err.message);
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
  if (ADMIN_NODE_ENV === 'PROD')
    return {
      message,
    };

  return {
    message,
    details,
  };
}
