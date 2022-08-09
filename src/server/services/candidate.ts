import { Investor } from './../../db/entity/Investor';
import { getRepository } from 'typeorm';

import { Candidate } from '../../db/entity/Candidate';
import { AddCandidateToWhitelistDto } from '../types/dto/WhitelistDto';
import { getInvestorOrCreate } from './investor';

export const createCandidate = async (addCandidateToWhitelistDto: AddCandidateToWhitelistDto) => {
  const candidate = new Candidate();
  const investor = await getInvestorOrCreate(addCandidateToWhitelistDto.wallet);

  candidate.projectId = addCandidateToWhitelistDto.projectId;
  candidate.fullName = addCandidateToWhitelistDto.fullName;
  candidate.email = addCandidateToWhitelistDto.email;
  candidate.telegram = addCandidateToWhitelistDto.telegram;
  candidate.twitter = addCandidateToWhitelistDto.twitter;
  candidate.investorId = investor.id;

  await getRepository(Candidate).save(candidate);
};

export const getCandidatesByInvestorId = (investorId: Investor['id']) =>
  getRepository(Candidate).find({
    where: { investorId },
    relations: ['project'],
    order: { createdAt: 'ASC' },
  });
