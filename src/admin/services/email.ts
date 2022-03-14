import { getRepository } from 'typeorm';
import { EmailSubscription } from '../../db/entity/EmailSubscription';

export const getEmails = async () => {
  const res = await getRepository(EmailSubscription).find({ select: ['email'] });

  const filteredEmails = new Map();

  res.forEach((v) => filteredEmails.set(v.email, ''));

  return Array.from(filteredEmails.keys());
};
