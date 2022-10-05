import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../db/entity';
import { encryptData } from '../../shared/crypto';

export const encodeEmailsInProgress = async () => {
  const progresses = await getRepository(LoyaltyProjectProgress).find();

  const encodedProgress = progresses.map((record) => {
    for (let index = 0; index < record.completedLoyaltyTasks.length; index++) {
      const element = record.completedLoyaltyTasks[index];

      if (element.body && element.body.email) {
        if (/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/.test(element.body.email)) {
          element.body.email = encryptData(element.body.email);
          record.completedLoyaltyTasks[index] = element;
        }
      }
    }
    return record;
  });

  await getRepository(LoyaltyProjectProgress).save(encodedProgress);
};
