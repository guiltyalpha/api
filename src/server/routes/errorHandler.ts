import { ErrorRequestHandler } from 'express';

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  return res.status(400).send('some error');
};
