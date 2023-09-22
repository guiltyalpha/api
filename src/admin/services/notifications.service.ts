import { NotFoundError, NotFoundErrorKeys } from '../../server/errors/NotFoundError';
import { CreateNotificationDto } from '../../db/types/interfaces/notifications.types';
import { notificationModel } from '../../db/models/Notification.model';
import { luckyDrawProgressModel } from '../../db/models/luckyDrawProgress.model';
import axios from 'axios';
import { getConfig } from '../config';
import { logger } from './logger';

const log = logger(__filename);

export namespace AdminNotificationsService {
  interface INotifyBySocket {
    investorIDs: number[];
    message: string;
    title: string;
  }

  export const create = async (data: CreateNotificationDto) => {
    if (data.payload.userIDs) {
      return notificationModel
        .createByInvestorIDs(
          {
            title: data.title,
            description: data.message,
            type: data.type,
          },
          data.payload.userIDs,
        )
        .then(() => {
          notifyBySocket({
            investorIDs: data.payload.userIDs as number[],
            message: data.message,
            title: data.title,
          });
        });
    }
    if (data.payload.questId) {
      const investors = await luckyDrawProgressModel.getInvestorsIdsByLoyaltyProjectId(data.payload.questId);
      return notificationModel
        .createByInvestorIDs(
          {
            title: data.title,
            description: data.message,
            type: data.type,
          },
          investors,
        )
        .then(() => {
          notifyBySocket({
            investorIDs: data.payload.userIDs as number[],
            message: data.message,
            title: data.title,
          });
        });
    }
  };

  export const update = async (id: number, data: CreateNotificationDto) => {
    const isIdExist = await notificationModel.findOneById(id);
    if (!isIdExist) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Notification with id ${id} was not found`);
    return notificationModel.update(id, data);
  };

  export const deleteNotificaiton = async (id: number) => {
    const isIdExist = await notificationModel.findOneById(id);
    if (!isIdExist) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Notification with id ${id} was not found`);
    return notificationModel.delete(id);
  };

  export const notifyBySocket = async (data: INotifyBySocket) => {
    const config = getConfig();
    console.log('notifyBySocket', notifyBySocket);
    try {
      return axios.post(`${config.NOTIFICATION_SERVICE_HOST}/notify`, data);
    } catch (e) {
      console.log('Error on sending notification by socket', e);
      log.error(`Error on sending notification by socket ${e}`);
    }
  };
}

