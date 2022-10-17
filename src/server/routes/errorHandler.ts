import { ErrorRequestHandler } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';

import { errorToLoggerProps, logger } from '../../shared/logger';

const log = logger(__filename);

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  if (err instanceof JsonWebTokenError && err.name === 'TokenExpiredError') return res.status(401).send();

  log.error({ props: errorToLoggerProps(err) });
  return res.status(400).send({ success: false });
};
