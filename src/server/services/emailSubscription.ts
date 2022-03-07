import { createQueryBuilder, getRepository } from 'typeorm';
import { EmailSubscription } from '../../db/entity/EmailSubscription';
import { EmailSubscriptionDto } from '../types/dto/EmailSubscriptionDto';

export const subscribeEmail = async (data: EmailSubscriptionDto) => {
  const emailSubsription = new EmailSubscription();

  emailSubsription.email = data.email;

  await createQueryBuilder().insert().into(EmailSubscription).values(emailSubsription).orIgnore(true).execute();

  // await getRepository(EmailSubscription).save(emailSubsription);
};
