import { Server } from 'socket.io';
import { UnauthorizedError, UnauthorizedErrorKeys } from '../../server/errors';
import { verifyAccessToken } from '../../server/services/entry/jwt';
import { investorModel } from '../../db/models';

const socketServer = new Server();

socketServer.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (token) {
    next();
  } else {
    next(new UnauthorizedError(UnauthorizedErrorKeys.WrongToken, 'Set token in handshake'));
  }
});

export const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) next(new UnauthorizedError(UnauthorizedErrorKeys.WrongToken, 'wrong token'));
  const { investorId } = verifyAccessToken(token);

  if (!investorId) next(new UnauthorizedError(UnauthorizedErrorKeys.WrongToken, 'wrong token'));
  const investor = await investorModel.getByInvestorId(investorId);
  if (!investor) next(new UnauthorizedError(UnauthorizedErrorKeys.WrongToken, 'wrong token'));

  next();
};
