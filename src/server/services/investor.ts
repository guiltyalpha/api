import { isAddress } from 'web3-utils';
import { investorService } from '../../shared/services/investor';
import { UpdateInvestorDto } from '../types/dto/InvestorDto';

export const updateInvestor = async (investorId: number, updatedInvestorDto: UpdateInvestorDto) => {
  const investor = await investorService.getByInvestorIdOrFail(investorId);

  if (updatedInvestorDto.wallet && !isAddress(updatedInvestorDto.wallet))
    throw new Error(`wallet: ${updatedInvestorDto.wallet} is wrong`);

  const updatedInvestor = { ...investor, ...updatedInvestorDto };

  await investorService.update(updatedInvestor);
};
