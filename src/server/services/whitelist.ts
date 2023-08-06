import { createQueryBuilder, getRepository } from 'typeorm';
import * as correlator from 'correlation-id';

import { Candidate } from './../../db/entity/Candidate';
import { Investor } from '../../db/entity/Investor';
import { Project } from '../../db/entity/Project';

import { logger } from './logger';
import { AddCandidateToWhitelistDto, CheckCandidateInWhitelistDto } from '../../db/types/interfaces/WhitelistDto';
import { createCandidate } from './candidate';
import { verifyReCaptcha } from './recaptcha';
import { WalletUser } from '../../db/entity';
import { NotFoundError, NotFoundErrorKeys } from '../errors/NotFoundError';
import { BadRequestError, BadRequestErrorKeys, ConflictError, ConflictErrorKeys } from '../errors';

const log = logger(__filename);

export const addCandidateToWhitelist = async (addCandidateToWhitelistDto: AddCandidateToWhitelistDto) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'addWalletToWhitelist' });
  $log.trace('start to add wallet to whitelisted');

  $log.trace('check is whitelisting period open');
  const isSubscriptionPeriodEnded = await isSubscriptionPeriodActive(addCandidateToWhitelistDto.projectId);
  if (isSubscriptionPeriodEnded)
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'isSubscriptionPeriodEnded');

  $log.trace('check is captcha verified');
  const recaptchaTokenVerified = await verifyReCaptcha(addCandidateToWhitelistDto.reCaptchaToken);
  if (!recaptchaTokenVerified)
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'captcha token is not verified');

  $log.trace('check if wallet is whitelisted');
  const isCandidateWithWalletAddedToProject = await isWalletWhitelisted(
    addCandidateToWhitelistDto.wallet,
    addCandidateToWhitelistDto.projectId,
  );
  if (isCandidateWithWalletAddedToProject)
    throw new ConflictError(ConflictErrorKeys.ConflictError, 'The wallet has added to project whitelist');

  $log.trace('create candidate and whitelist project');
  await createCandidate(addCandidateToWhitelistDto);
};

export const checkIsCandidateInWhitelist = async (checkCandidateInWhitelistDto: CheckCandidateInWhitelistDto) => {
  const isThisWalletWhitelisted = await isWalletWhitelisted(
    checkCandidateInWhitelistDto.wallet,
    checkCandidateInWhitelistDto.projectId,
  );
  return {
    isWalletWhitelisted: isThisWalletWhitelisted,
  };
};

const isWalletWhitelisted = async (wallet: WalletUser['address'], projectId: Project['id']) => {
  const candidate = await createQueryBuilder()
    .select('candidate.id', 'id')
    .from(Candidate, 'candidate')
    .innerJoin(Investor, 'investor', 'investor.id = candidate."investorId"')
    .leftJoin(WalletUser, 'walletUser', 'walletUser."investorId" = investor.id')
    .where('candidate.projectId = :projectId', { projectId })
    .andWhere('walletUser.address = :wallet', { wallet: wallet?.toLowerCase() })
    .execute();

  return !!candidate.length;
};

const isSubscriptionPeriodActive = async (id: Project['id']) => {
  const project = await getRepository(Project).findOne({ where: { id } });
  if (!project) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Project with id:${id} doesn't exist`);

  const subscriptionStart = project.subscribeStartAt?.getTime();
  const subscriptionEnd = project.subscribeEndAt?.getTime();

  if (!subscriptionStart || !subscriptionEnd) return true;

  const now = new Date().getTime();
  return subscriptionStart >= now && now <= subscriptionEnd;
};
