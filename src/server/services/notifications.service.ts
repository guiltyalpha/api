import { notificationModel } from '../../db/models/Notification.model';
import { TNotificationTypes } from '../../db/types/interfaces/notifications.types';
import { investorModel, taskProgressModel } from '../../db/models';
import axios from 'axios';
import { getConfig } from '../config';
import { LoyaltyProject, NotificationEntity } from '../../db/entity';
import { Logger } from './logger';

const log = new Logger();

export namespace NotificationsServerService {
  export interface IGetNotifications {
    investorId: number;
    viewed: boolean | null;
    pagination?: {
      page?: number;
      pageSize?: number;
    };
  }

  interface ICreateNotifcation {
    investorIDs: number[];
    type: TNotificationTypes;
    title: string;
    description: string;
  }

  export const getNotifications = async ({ investorId, viewed, pagination }: IGetNotifications) => {
    const where = {
      investorId,
    };
    if (viewed !== null) {
      where['viewed'] = viewed;
    }

    if (!pagination) {
      const items = await notificationModel.findAll({ where, order: 'DESC' });
      return {
        items,
        total: items.length,
      };
    }

    return notificationModel.paginatable({
      where,
      page: pagination.page as number,
      pageSize: pagination.pageSize as number,
      order: 'DESC',
    });
  };

  export const viewNotifications = async (IDs: number[], investorId: number) => {
    await Promise.all(IDs.map((id) => notificationModel.update(id, { viewed: true })));
    return notificationModel.findNotViewedNotificationsByInvestorId(investorId);
  };

  export const notifyGuaranteedWinners = async (loyaltyProject: LoyaltyProject, investors: number[]) => {
    try {
      const notifications = await Promise.all(
        investors.map(async (investorId) => {
          const investorProgress = await taskProgressModel.getInvestorScoreboardInfo(loyaltyProject.id, investorId);

          const isWinner = investorProgress.earnedPoints > (loyaltyProject.threshold || 0);

          return isWinner
            ? await notificationModel.create({
                title: loyaltyProject.title,
                payload: {
                  message: 'You are eligible for the main draw!',
                },
                investorId: investorId,
                type: 'guaranteed',
              })
            : null;
        }),
      );
      return notifyBySocket(notifications.filter(Boolean));
    } catch (e) {
      console.log('Error on sending notification by socket', e);
      log.error(`Error on notifyGuaranteedWinners ${e}`);
    }
  };

  export const notifyBySocket = async (notifications: NotificationEntity[]): Promise<void> => {
    const config = getConfig();
    try {
      await axios.post(`${config.NOTIFICATION_SERVICE_HOST}/notify`, {
        notifications,
      });
    } catch (e) {
      console.log('Error on sending notification by socket', e);
      log.error(`Error on sending notification by socket ${e}`);
    }
  };

  export const createNotificationByInvestorIDs = async ({
    investorIDs,
    title,
    type,
    description,
  }: ICreateNotifcation) => {
    const notifications = await notificationModel.createByInvestorIDs(
      {
        title,
        description,
        type,
      },
      investorIDs,
    );
    const filteredInvestorIDs = await investorModel.getWithRecentActivity(investorIDs);
    const NOTIFICATION_SERVICE_HOST = getConfig().NOTIFICATION_SERVICE_HOST;
    const notificationsWithFilteredUsers = Promise.all(
      filteredInvestorIDs.map((investor) =>
        notifications.find((notification) => notification.investorId === investor.id),
      ),
    );
    return axios.post(`${NOTIFICATION_SERVICE_HOST}/notify`, { notifications: notificationsWithFilteredUsers });
  };
}
