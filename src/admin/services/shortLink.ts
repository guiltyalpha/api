import { getRepository } from 'typeorm';
import { ShortLink } from '../../db/entity/ShortLink';
import { ShortLinkDto } from '../types/dto/ShortDto';

export const addShortLink = async (data: ShortLinkDto) => {
  const link = new ShortLink();

  link.shortLink = data.shortLink;
  link.source = data.source;

  await getRepository(ShortLink).save(link);
};
