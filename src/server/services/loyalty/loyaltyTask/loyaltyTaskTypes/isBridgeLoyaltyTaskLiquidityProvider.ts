import { Interface, getAddress, AbiCoder } from 'ethers';
import { blockchainService } from '../../../blockchain.service';
import { LoyaltyTask } from '../../../../../db/entity';
import { DEXTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isBridgeLoyaltyTaskLiquidityProvider = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const { contractAddress, chainId, methodAbi } = loyaltyTask.body as DEXTaskBody;

  const transaction = await blockchainService.getTransactionsOfContractByMethodABI(
    contractAddress,
    methodAbi[0].name,
    chainId,
  );
  const contract = new Interface(methodAbi);
  const tx = transaction.find((tx) => {
    const parsed = contract.parseTransaction({ data: tx.input });
    const decodedValue = AbiCoder.defaultAbiCoder().decode(['bytes32'], parsed?.args[1]);
    const extractedAddress = '0x' + decodedValue[0].slice(26);
    return getAddress(extractedAddress).toLowerCase() === wallet.toLowerCase();
  });

  if (!tx) throw new Error(`No transactions found for wallet: ${wallet} and contract: ${contractAddress}`);
  return tx;
};
