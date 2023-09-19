import { Server, Socket } from 'socket.io';

export namespace NotificationsService {
  export interface INotifyUser {
    userId: number;
    title: string;
    message: string;
  }

  export class NotificationService {
    private userSockets: Map<number, Socket[]>;
    private io: Server;

    initSocket(io: Server) {
      this.io = io;
      this.io.on('connection', this.handleConnection);
    }

    private handleConnection(socket: Socket) {
      socket.on('authenticate', (userId: number) => {
        const userSockets = this.userSockets.get(userId) || [];
        this.userSockets.set(userId, [...userSockets, socket]);
      });

      socket.on('disconnect', () => {
        this.userSockets.forEach((value, key) => {
          const userSockets = value.filter((userSocket) => userSocket.id !== socket.id);
          this.userSockets.set(key, userSockets);
        });
      });
    }

    async notifyUser(data: INotifyUser) {
      const userSockets = this.userSockets.get(data.userId) || [];
      await Promise.all(userSockets.map((socket) => socket.emit('new-notification', data.message)));
    }
  }

  export const notificationService = new NotificationService();
}
