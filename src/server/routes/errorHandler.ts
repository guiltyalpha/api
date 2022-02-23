import { ErrorRequestHandler } from 'express';

import { logger } from '../../shared/logger';

const log = logger(__filename);

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  log.error(JSON.stringify(err));
  return res.status(400).send({ success: false });
};
