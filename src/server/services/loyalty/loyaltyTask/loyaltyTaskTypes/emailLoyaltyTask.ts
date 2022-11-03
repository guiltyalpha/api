import { getRepository } from 'typeorm';

import { Suggestion } from '../../../../../db/entity';

export const isEmailLoyaltyTask = async (body: any) => {
  const suggestion = new Suggestion();

  if (body.email && /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/.test(body.email)) {
    suggestion.description = 'emailLoyaltyTask';
    suggestion.email = body.email;

    await getRepository(Suggestion).save(suggestion);

    return true;
  }

  return false;
};
