import { getRepository } from 'typeorm';

import { Investor, Participation, Project } from '../../../db/entity';

export const getParticipationsInNetwork = (investorId: Investor['id'], network: Project['network']) => {
  return getRepository(Participation).find({
    relations: ['sale', 'sale.project'],
    where: { investorId, sale: { project: { network } } },
    order: { createdAt: 'ASC' },
  });
};

export const getParticipations = (investorId: Investor['id']) => {
  return getRepository(Participation).find({
    relations: ['sale', 'sale.project'],
    where: { investorId },
    order: { createdAt: 'ASC' },
  });
};
