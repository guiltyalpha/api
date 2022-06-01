import { getRepository } from 'typeorm';
import { ShortLink } from '../../db/entity/ShortLink';
import { ShortLinkDeleteDto, ShortLinkDto } from '../types/dto/ShortDto';

export const addShortLink = async (data: ShortLinkDto) => {
  const link = new ShortLink();

  link.shortLink = data.shortLink;
  link.source = data.source;

  await getRepository(ShortLink).save(link);
};

export const deleteShortLink = async (data: ShortLinkDeleteDto) => {
  const link = await getRepository(ShortLink).findOneOrFail({ where: { shortLink: data.shortLink } });

  await getRepository(ShortLink).delete(link.id);
};
