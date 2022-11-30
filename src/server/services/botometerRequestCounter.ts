import { getRepository } from 'typeorm';

import { BotometerRequests } from '../../db/entity/BotometerRequests';

import { sendSNSNotification } from '../../shared/services/aws/sns';

import { getConfig } from '../config';

const { BOTOMETER_NOTIFIED_AMOUNT_REQUEST: BOTOMETER_NOTIFIED_AMOUNT_REQUEST } = getConfig();

export const collectBotometerRequest = async () => {
  const botometerRequestsRepository = getRepository(BotometerRequests);
  await botometerRequestsRepository.save({});
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const requestsToday = await botometerRequestsRepository
    .createQueryBuilder('q')
    .where(`q.createdAt BETWEEN '${start.toUTCString()}' AND '${end.toUTCString()}'`)
    .getCount();
  if (requestsToday === BOTOMETER_NOTIFIED_AMOUNT_REQUEST) {
    const message = `Botometer request count reached ${BOTOMETER_NOTIFIED_AMOUNT_REQUEST}`;
    sendSNSNotification(message);
  }
};

export const removeOldBotometerRecords = async () => {
  const botometerRequestsRepository = getRepository(BotometerRequests);
  const now = new Date();
  const removeFromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
  botometerRequestsRepository
    .createQueryBuilder()
    .delete()
    .where('createdAt <= :removeFromDate', { removeFromDate })
    .execute();
};
