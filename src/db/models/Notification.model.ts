import { BaseRepositoryService } from './BaseRepository';
import { NotificationEntity } from '../entity/Notification.entity';

export class NotificationModel extends BaseRepositoryService<NotificationEntity> {
  constructor() {
    super(NotificationEntity);
  }
}

export const notificationModel = new NotificationModel();
