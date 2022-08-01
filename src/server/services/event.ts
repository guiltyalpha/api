import { getRepository } from 'typeorm';

import { Event } from './../../db/entity/Event';
import { GetEvent } from '../../shared/interfaces';
import { getConfig } from '../config';

const { S3_BUCKET } = getConfig();

export const getEvent = async (): Promise<GetEvent> => {
  const event = await getRepository(Event).findOneOrFail({
    status: true,
  });

  return {
    title: event.title,
    shortDescription: event.shortDescription,
    description: event.description,
    link: event.link,
    bucket: S3_BUCKET,
  };
};
