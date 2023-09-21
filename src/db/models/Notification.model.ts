import { BaseRepositoryService } from './BaseRepository';
import { NotificationEntity } from '../entity/Notification.entity';
import { TNotificationTypes } from '../types/interfaces/notifications.types';

type TBaseNotificationParams = {
  title: string;
  description: string;
  type: TNotificationTypes;
};

export class NotificationModel extends BaseRepositoryService<NotificationEntity> {
  constructor() {
    super(NotificationEntity);
  }

  createByInvestorIDs({ title, description }: TBaseNotificationParams, investorIDs: number[]) {
    return Promise.all(
      investorIDs.map((investorId) => {
        let entity = new NotificationEntity();
        entity = {
          ...entity,
          title,
          payload: {
            message: description,
          },
          investorId,
        };
        return this.repository.save(entity);
      }),
    );
  }
}

export const notificationModel = new NotificationModel();
