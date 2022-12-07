import { Participation, Sale } from '../../db/entity';
import { getChain } from '../../shared/services/chainId';
import { callProjectContract, ContractMethod } from '../../shared/services/contract';
import { isNftProject } from './project';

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

export const getTokenSaleinfo = async (sale: Sale, node: string,) => {
  const tokenSaleinfo = await callProjectContract(
    {
      contract: sale.project.projectAddress,
      method: ContractMethod.getTokenSaleInfo,
      params: {
        $1saleId: sale.id.toString(),
      },
    },
    'call',
    node,
    sale.project.projectType === 'INO',
  );
  return tokenSaleinfo;
};
