import { WrongParameterError } from './../errors/wrongParameterError';
import { getRepository, Not } from 'typeorm';

import { Event } from '../../db/entity/Event';
import { CreateEventDto, UpdateEventDto } from '../../db/types/interfaces/EventDto';

const dataToEvent = (eventDto: CreateEventDto) => {
  const event = new Event();

  event.title = eventDto.title;
  event.shortDescription = eventDto.shortDescription;
  event.description = eventDto.description;
  event.link = eventDto.link;
  event.isBanner = eventDto.isBanner || false;

  return event;
};

const setOtherEventWithoutBanner = async (id: Event['id']) => {
  const eventRepository = getRepository(Event);

  await eventRepository.update(
    {
      id: Not(id),
    },
    { isBanner: false },
  );
};

export const createEvent = async (eventDto: CreateEventDto) => {
  const savedEvent = await getRepository(Event).save(dataToEvent(eventDto));

  if (eventDto.isBanner) await setOtherEventWithoutBanner(savedEvent.id);

  return savedEvent.id;
};

export const updateEvent = async (id: number, eventDto: UpdateEventDto) => {
  const eventRepository = getRepository(Event);

  const event = await eventRepository.findOne(id);

  if (!event) throw new WrongParameterError(`event doesn't exist`);

  const updatedEvent = { ...event, ...eventDto } as Event;

  await eventRepository.save(updatedEvent);

  if (eventDto.isBanner) await setOtherEventWithoutBanner(id);
};

export const deleteEvent = async (id: Event['id']) => {
  const eventRepository = getRepository(Event);
  const event = await eventRepository.findOne(id);

  if (!event) throw new WrongParameterError(`event doesn't exist`);
  if (event.isBanner) throw new WrongParameterError(`event with banner can't be deleted`);

  await eventRepository.delete(id);
};

export const getAllEvents = () => {
  return getRepository(Event).find({});
};
