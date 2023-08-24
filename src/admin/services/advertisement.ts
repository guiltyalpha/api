import { CreateAdvertisementDto, UpdateAdvertisementDto } from '../../db/types/interfaces/AdvertisementDto';
import { Advertisement } from '../../db/entity';
import { getRepository } from 'typeorm';
import { WrongParameterError } from '../errors';

export const createAdvertisement = async (advertisementDto: CreateAdvertisementDto) => {
  const advertisementRepository = getRepository(Advertisement);
  const advertisement = new Advertisement();
  advertisement.title = advertisementDto.title;
  advertisement.icon = advertisementDto.icon;
  advertisement.tooltip = advertisementDto.tooltip;
  advertisement.items = [];
  if (advertisementDto.items) {
    advertisement.items = advertisementDto.items;
  }

  return await advertisementRepository.save(advertisement);
};

export const updateAdvertisement = async (id: number, eventDto: UpdateAdvertisementDto) => {
  const advertisementRepository = getRepository(Advertisement);

  const advertisement = await advertisementRepository.findOne(id);

  if (!advertisement) throw new WrongParameterError(`advertisement doesn't exist`);

  const updatedAdvertisement = { ...advertisement, ...eventDto } as Advertisement;

  return await advertisementRepository.save(updatedAdvertisement);
};

export const deleteAdvertisement = async (id: number) => {
  const eventRepository = getRepository(Advertisement);
  const event = await eventRepository.findOne(id);

  if (!event) throw new WrongParameterError(`event doesn't exist`);

  return await eventRepository.delete(id);
};
