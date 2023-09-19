import { Server, Socket } from 'socket.io';
import { NotificationEntity } from '../../../db/entity/Notification.entity';
import { notificationModel } from '../../../db/models/Notification.model';

export class NotificationService {
  private userSockets: Map<number, Socket>;

  constructor(private readonly io: Server) {
    this.io.on('connection', this.handleConnection);
  }

  private handleConnection(socket: Socket) {
    socket.on('authenticate', (userId: number) => {
      this.userSockets.set(userId, socket);
    });

    socket.on('disconnect', () => {
      this.userSockets.forEach((value, key) => {
        if (value.id === socket.id) {
          this.userSockets.delete(key);
        }
      });
    });
  }

  async createAndNotify(notificationData: Partial<NotificationEntity>) {
    const createdNotification = await notificationModel.create(notificationData);
    this.io.emit('new-notification', createdNotification);
    return createdNotification;
  }
}
