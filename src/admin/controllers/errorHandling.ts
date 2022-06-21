import { NextFunction, Request, Response } from 'express';
import { ValidateError } from 'tsoa';

import { errorToLoggerProps, logger } from '../../shared/logger';

const log = logger(__filename);

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): Response | void {
  if (err instanceof ValidateError) {
    log.error('Validation Failed');
    return res.status(401).send({
      message: 'Validation Failed',
      details: err?.message,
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
