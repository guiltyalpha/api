import { getRepository } from 'typeorm';

import { User, Participation, Project } from '../../../db/entity';

export const getParticipationsInNetwork = (investorId: User['id'], network: Project['network']) => {
  return getRepository(Participation).find({
    relations: ['sale', 'sale.project'],
    where: { investorId, sale: { project: { network } } },
    order: { createdAt: 'ASC' },
  });
};

export const getParticipations = (investorId: User['id']) => {
  return getRepository(Participation).find({
    relations: ['sale', 'sale.project'],
    where: { investorId },
    order: { createdAt: 'ASC' },
  });
};
