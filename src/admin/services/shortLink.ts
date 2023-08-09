import { getRepository } from 'typeorm';
import { ShortLink } from '../../db/entity/ShortLink';
import { WrongParameterError } from '../errors';
import { createShortLinkDto, updateShortLinkDto } from '../../db/types/interfaces/ShortDto';

export const addShortLink = async (data: createShortLinkDto) => {
  const link = new ShortLink();

  link.shortLink = data.shortLink;
  link.source = data.source;

  const savedLink = await getRepository(ShortLink).save(link);
  return savedLink.id;
};

export const updateShortLinkById = async (id: number, data: updateShortLinkDto) => {
  const link = await getRepository(ShortLink).findOne(id);

  if (!link) throw new WrongParameterError(`short-link doesn't exist`);

  const updatedLink = { ...link, ...data };
  await getRepository(ShortLink).save(updatedLink);
};

export const deleteShortLink = async (id: number) => {
  const link = await getRepository(ShortLink).findOne(id);

  if (!link) throw new WrongParameterError(`short-link doesn't exist`);

  await getRepository(ShortLink).delete(link.id);
};

export const getAllShortLink = async () => {
  const links = await getRepository(ShortLink).find({});
  return links.map((aLink) => {
    return { id: aLink.id, shortLink: aLink.shortLink, source: aLink.source };
  });
};
