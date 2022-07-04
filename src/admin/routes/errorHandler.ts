import { ErrorRequestHandler } from 'express';

import { errorToLoggerProps, logger } from '../../shared/logger';

const log = logger(__filename);

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  log.error({ props: errorToLoggerProps(err) });
  return res.status(400).send({ message: err.message });
};
