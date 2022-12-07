import { randomBytes } from 'crypto';
import { getRepository } from 'typeorm';

import { AuthToken } from '../../db/entity/AuthToken';
import { constants } from '../../shared/constants';

export const generateTransactionToken = () => {
  const token = randomBytes(constants.authTokenBufferLength).toString('hex');
  return token;
};

export const saveTransactionToken = async (token: string) => {
  const authTokenRecord = new AuthToken();
  authTokenRecord.token = token;
  authTokenRecord.activedTo = new Date(Date.now() + constants.autoTokenActiveTime);

  return getRepository(AuthToken).save(authTokenRecord);
};

export const checkIsTransactionTokenCorrect = async (token: string) => {
  const authTokenRepository = getRepository(AuthToken);
  const tokenRecord = await authTokenRepository.findOne({
    where: {
      token,
    },
  });

  if (!tokenRecord) return false;

  // remove this token and other older records
  await authTokenRepository
    .createQueryBuilder()
    .delete()
    .where('id=:id', {
      id: tokenRecord.id,
    })
    .orWhere('"activedTo" < now()')
    .execute();

  return true;
};
