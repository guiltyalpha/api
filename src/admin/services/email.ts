import { getRepository } from 'typeorm';
import { EmailSubscription } from '../../db/entity/EmailSubscription';

export const getEmails = async () => {
  const res = await getRepository(EmailSubscription).find({ select: ['email'] });

  const filteredEmails = new Map();

  res.forEach((v) => filteredEmails.set(v.email, ''));

  return Array.from(filteredEmails.keys());
};

export const saveEmails = async (emails: string[]) => {
  await getRepository(EmailSubscription).save(
    emails.map((email) => {
      return {
        email,
      };
    }),
  );
  // await Promise.all(
  //   emails.map((x) => {
  //     getRepository(EmailSubscription).save({ email: x });
  //   }),
  // );

  return true;
};
