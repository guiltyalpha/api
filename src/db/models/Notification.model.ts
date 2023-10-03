import { BaseRepositoryService } from './BaseRepository';
import { NotificationEntity } from '../entity';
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

  createByInvestorIDs(
    { title, description, type }: TBaseNotificationParams,
    investorIDs: number[],
  ): Promise<NotificationEntity[]> {
    return Promise.all(
      investorIDs.map((investorId) => {
        let entity = new NotificationEntity();
        entity = {
          ...entity,
          title,
          payload: {
            message: description,
          },
          type,
          investorId,
        };
        return this.repository.save(entity);
      }),
    );
  }

  findNotViewedNotificationsByInvestorId(investorId: number) {
    return this.repository.find({
      where: {
        investorId,
        viewed: false,
      },
    });
  }
}

export const notificationModel = new NotificationModel();
