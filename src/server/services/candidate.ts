import { Investor } from './../../db/entity/Investor';
import { getRepository } from 'typeorm';

import { Candidate } from '../../db/entity/Candidate';
import { AddCandidateToWhitelistDto } from '../../db/types/interfaces/WhitelistDto';
import { investorModel } from '../../db/models/investorModel';

export const createCandidate = async (addCandidateToWhitelistDto: AddCandidateToWhitelistDto) => {
  const candidate = new Candidate();
  const investor = await investorModel.getByWalletOrCreate(addCandidateToWhitelistDto.wallet);

  candidate.projectId = addCandidateToWhitelistDto.projectId;
  candidate.fullName = addCandidateToWhitelistDto.fullName;
  candidate.email = addCandidateToWhitelistDto.email;
  candidate.telegram = addCandidateToWhitelistDto.telegram;
  candidate.twitter = addCandidateToWhitelistDto.twitter;
  candidate.investorId = investor.id;

  await getRepository(Candidate).save(candidate);
};

export const getCandidatesByInvestorId = (investorId: Investor['id']) => {
  return getRepository(Candidate)
    .createQueryBuilder('candidate')
    .leftJoinAndSelect('candidate.project', 'project')
    .leftJoinAndSelect('project.sales', 'sales')
    .where(`candidate.investorId = ${investorId}`)
    .getMany();
};
