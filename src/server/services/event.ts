import { getRepository } from 'typeorm';

import { Event } from './../../db/entity/Event';
import { GetEvent } from '../../db/types/interfaces/interface-index';
import { getConfig } from '../config';

const { S3_BUCKET } = getConfig();

export const getEventByLink = async (eventLink: string): Promise<GetEvent> => {
  const event = await getRepository(Event).findOneOrFail({
    where: {
      link: eventLink,
    },
  });

  return responseEvent(event);
};

export const getEvents = async (): Promise<GetEvent[]> => {
  const events = await getRepository(Event).find();

  return events.map((event) => responseEvent(event));
};

const responseEvent = (event: Event) => {
  return {
    title: event.title,
    shortDescription: event.shortDescription,
    description: event.description,
    link: event.link,
    isBanner: event.isBanner,
    bucket: S3_BUCKET,
  };
};
