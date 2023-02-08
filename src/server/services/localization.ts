import { getRepository } from 'typeorm';
import { Localization } from '../../db/entity';
import { logger } from '../../shared/logger';

const log = logger(__filename);
export const getLocalization = async (objId: number, language?: string) => {
  console.log('Get localization');
  const $log = log.child({ traceId: objId, method: 'getLocalization' });
  $log.trace('getLocalization');
  return await getRepository(Localization)
    .findOneOrFail({
      where: {
        loyaltyTaskId: objId,
        lang: language,
      },
    })
    .then((data) => {
      return data.body;
    });
};
