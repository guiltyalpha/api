import { Server } from 'socket.io';
import { UnauthorizedError, UnauthorizedErrorKeys } from '../../server/errors';
import { NotificationsService } from './services/notifications.service';

const socketServer = new Server();

socketServer.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (token) {
    next();
  } else {
    next(new UnauthorizedError(UnauthorizedErrorKeys.WrongToken, 'Set token in handshake'));
  }
});

NotificationsService.notificationService.initSocket(socketServer);
