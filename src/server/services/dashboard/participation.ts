import { getRepository } from 'typeorm';

import { Investor, Participation, Project } from '../../../db/entity';
import { getChain } from '../../../shared/services/chainId';
import { callProjectContract, ContractMethod } from '../../../shared/services/contract';
import { isNftProject } from '../project';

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

export const getParticipationInfo = async (participation: Participation, wallet: string) => {
  const node = await getChain(participation.sale.project.network);

  const participantInfo = await callProjectContract(
    {
      contract: participation.sale.project.projectAddress,
      method: ContractMethod.getTokenSaleParticipantInfo,
      params: {
        $1saleId: participation.saleId.toString(),
        $2wallet: wallet,
      },
    },
    'call',
    node.node,
    isNftProject(participation.sale.project),
  );

  return participantInfo;
};
