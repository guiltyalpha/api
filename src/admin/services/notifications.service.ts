import { NotFoundError, NotFoundErrorKeys } from '../../server/errors/NotFoundError';
import { CreateNotificationDto } from '../../db/types/interfaces/notifications.types';
import { notificationModel } from '../../db/models/Notification.model';
import { luckyDrawProgressModel } from '../../db/models/luckyDrawProgress.model';
import axios from 'axios';
import { getConfig } from '../config';
import { logger } from './logger';
import { LoyaltyProject, NotificationEntity } from '../../db/entity';
import { taskProgressModel } from '../../db/models';
import { loyaltyRewardModel } from '../../db/models/loyaltyRewardModel';

const log = logger(__filename);

export namespace AdminNotificationsService {
  export const createAndNotify = async (data: CreateNotificationDto) => {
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
        .then(notifyBySocket);
    }
    if (data.payload.questId) {
      const investors = await taskProgressModel.findUniqueInvestorsIDsByLoyaltyProjectId(data.payload.questId);
      return notificationModel
        .createByInvestorIDs(
          {
            title: data.title,
            description: data.message,
            type: data.type,
          },
          investors,
        )
        .then(notifyBySocket);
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

  export const notifyScoreboardWinners = async (loyaltyProject: LoyaltyProject) => {
    const investors = await taskProgressModel.findUniqueInvestorsIDsByLoyaltyProjectId(loyaltyProject.id);
    const notifications = await Promise.all(
      investors.map(async (investorId) => {
        const rewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
        const investorProgress = await taskProgressModel.getInvestorScoreboardInfo(loyaltyProject.id, investorId);

        const isWinner = rewards.some((reward) =>
          reward.startPlace &&
          reward.endPlace &&
          reward.startPlace <= investorProgress.place &&
          reward.endPlace >= investorProgress.place
            ? reward.amount
            : 0,
        );

        return isWinner
          ? await notificationModel.create({
              title: loyaltyProject.title,
              payload: {
                message: generateTextByPlace(investorProgress.place),
              },
              investorId: investorId,
              type: 'scoreboard',
            })
          : null;
      }),
    );
    return notifyBySocket(notifications.filter(Boolean));
  };

  export const notifyGuaranteedWinners = async (loyaltyProject: LoyaltyProject) => {
    const investors = await taskProgressModel.findUniqueInvestorsIDsByLoyaltyProjectId(loyaltyProject.id);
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
  };

  const generateTextByPlace = (place: number): string => {
    const lastDigit = place % 10;
    const suffix =
      place === 11 || place === 12 || place === 13
        ? 'th'
        : lastDigit === 1
        ? 'st'
        : lastDigit === 2
        ? 'nd'
        : lastDigit === 3
        ? 'rd'
        : 'th';

    return `You took ${place}${suffix} place!`;
  };
}
