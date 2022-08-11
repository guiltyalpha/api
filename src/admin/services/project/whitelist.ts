import { getRepository } from 'typeorm';

import { Candidate, Project } from '../../../db/entity';

export const getWhitelistCandidates = (projectId: Project['id']) => {
  return getRepository(Candidate).find({ where: { projectId }, order: { id: 'ASC' } });
};
