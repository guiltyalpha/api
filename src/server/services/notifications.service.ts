import { notificationModel } from '../../db/models/Notification.model';

export namespace NotificationsServerService {
  export interface IGetNotifications {
    investorId: number;
    viewed: boolean;
    pagination?: {
      page?: number;
      pageSize?: number;
    };
  }

  export const getNotifications = async ({ investorId, viewed, pagination }: IGetNotifications) => {
    if (!pagination) return notificationModel.findAll({ where: { investorId, viewed } });

    return notificationModel.paginatable({
      where: {
        investorId,
        viewed,
      },
      page: pagination.page as number,
      pageSize: pagination.pageSize as number,
    });
  };

  export const viewNotification = async (id: number) => {
    return notificationModel.update(id, { viewed: true });
  };
}
