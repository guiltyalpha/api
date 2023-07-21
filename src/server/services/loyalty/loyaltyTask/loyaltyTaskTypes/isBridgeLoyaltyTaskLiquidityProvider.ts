import { Interface, getAddress, AbiCoder } from 'ethers';
import { blockchainService } from '../../../blockchain.service';
import { LoyaltyTask } from '../../../../../db/entity';
import { BridgeTaskBody } from '../../../../types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestTypes } from '../../../../errors';

export const isBridgeLoyaltyTaskLiquidityProvider = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const { bridgeAddress, chainId, methodAbi, tokenAddress } = loyaltyTask.body as BridgeTaskBody;

  const transaction = await blockchainService.getTransactionsOfContractByMethodABI(
    bridgeAddress,
    methodAbi[0].name,
    chainId,
  );
  const contract = new Interface(methodAbi);
  const tx = transaction.find((tx) => {
    const parsed = contract.parseTransaction({ data: tx.input });
    const decodedValue = AbiCoder.defaultAbiCoder().decode(['bytes32'], parsed?.args[1]);
    const extractedAddress = '0x' + decodedValue[0].slice(26);
    const decodedTokenAddress = AbiCoder.defaultAbiCoder().decode(['bytes32'], parsed?.args[3]);
    const extractedTokenAddress = '0x' + decodedTokenAddress[0].slice(26);

    return (
      getAddress(extractedAddress).toLowerCase() === wallet.toLowerCase() &&
      getAddress(extractedTokenAddress).toLowerCase() === tokenAddress.toLowerCase()
    );
  });

  if (!tx)
    throw new BadRequestError({
      errorCode: BadRequestTypes.NotValidParameter.errorCode,
      message: `No transactions found for wallet: ${wallet} and contract: ${bridgeAddress}`,
    });
  return tx;
};
