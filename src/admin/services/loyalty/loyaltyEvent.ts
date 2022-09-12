import { getRepository, Not } from 'typeorm';

import { LoyaltyEvent } from '../../../db/entity';
import { WrongParameterError } from '../../errors/wrongParameterError';
import { CreateLoyaltyEventDto, UpdateLoyaltyEventDto } from '../../types/dto/loyalty/LoyaltyEventDto';

const dataToLoyaltyEvent = (eventDto: CreateLoyaltyEventDto) => {
  const event = new LoyaltyEvent();

  event.title = eventDto.title;
  event.shortDescription = eventDto.shortDescription;
  event.description = eventDto.description;
  event.status = eventDto.status || false;

  return event;
};

const setOtherLoyaltyEventUnavalible = async (id: LoyaltyEvent['id']) => {
  await getRepository(LoyaltyEvent).update(
    {
      id: Not(id),
    },
    { status: false },
  );
};

export const createLoyaltyEvent = async (loyaltyEventDto: CreateLoyaltyEventDto) => {
  const savedLoyaltyEvent = await getRepository(LoyaltyEvent).save(dataToLoyaltyEvent(loyaltyEventDto));

  if (loyaltyEventDto.status) await setOtherLoyaltyEventUnavalible(savedLoyaltyEvent.id);

  return savedLoyaltyEvent.id;
};

export const updateLoyaltyEvent = async (id: number, loyaltyEventDto: UpdateLoyaltyEventDto) => {
  const loyaltyEventRepository = getRepository(LoyaltyEvent);

  const loyaltyEvent = await loyaltyEventRepository.findOne(id);

  if (!loyaltyEvent) throw new WrongParameterError(`loyaltyEvent doesn't exist`);

  const updatedLoyaltyEvent = { ...loyaltyEvent, ...loyaltyEventDto } as LoyaltyEvent;

  await loyaltyEventRepository.save(updatedLoyaltyEvent);

  if (loyaltyEventDto.status) await setOtherLoyaltyEventUnavalible(id);
};

export const deleteLoyaltyEvent = async (id: LoyaltyEvent['id']) => {
  const loyaltyEventRepository = getRepository(LoyaltyEvent);
  const loyaltyEvent = await loyaltyEventRepository.findOne(id);

  if (!loyaltyEvent) throw new WrongParameterError(`loyaltyEvent doesn't exist`);
  if (loyaltyEvent.status) throw new WrongParameterError(`loyaltyEvent with status true can't be deleted`);

  await loyaltyEventRepository.delete(id);
};

export const getAllLoyaltyEvents = () => {
  return getRepository(LoyaltyEvent).find({});
};
