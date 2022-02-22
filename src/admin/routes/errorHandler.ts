import { ErrorRequestHandler } from 'express';

export const errorRequestHandler: ErrorRequestHandler = async (err, req, res, next) => {
  console.log(err);
  return res.status(400).send({ success: false });
};
