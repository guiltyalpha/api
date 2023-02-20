import { getRepository } from 'typeorm';
import { Localization } from '../../db/entity';
import { logger } from '../../shared/logger';

const log = logger(__filename);
export const getLocalization = async (objId: string, language?: string) => {
  console.log('Get localization');
  const $log = log.child({ traceId: objId, method: 'getLocalization' });
  $log.trace('getLocalization');
  return await getRepository(Localization)
    .findOne({
      where: {
        objId: objId,
        lang: language,
      },
    })
    .then((data) => {
      if (data) return data.body;
    });
};
