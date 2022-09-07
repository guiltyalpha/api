import { getRepository } from 'typeorm';
import Web3 from 'web3';

import { DeployHistory, Sale } from '../../../db/entity';
import { VestingItem } from '../../../db/entity/Sale';
import { getChain } from '../../../shared/services/chainId';
import { callProjectContract, ContractMethod } from '../../../shared/services/contract';
import { getConfig } from '../../config';
import { WrongParameterError } from '../../errors';
import { CreateSaleDto, UpdateSaleDto } from '../../types/dto/SaleDto';

const validateVestingAmount = (vesting: VestingItem[]) => {
  let commonVesting = 0;

  vesting.forEach((value) => {
    commonVesting += value.percentage;
  });

  if (commonVesting > 100) throw new WrongParameterError('Amount of vesting value more than 100%');
};

const dataToSale = (data: CreateSaleDto) => {
  validateVestingAmount(data.vesting);

  const sale = new Sale();
  sale.headImage = data.headImage;
  sale.hardCap = data.hardCap || null;
  sale.totalSupply = data.totalSupply;
  sale.maxAllocation = data.maxAllocation;
  sale.minAllocation = data.minAllocation;
  sale.pricePerToken = data.pricePerToken;
  sale.tokenHolder = data.tokenHolder;
  sale.vesting = data.vesting;
  sale.projectId = data.projectId;
  sale.gasLimit = data.gasLimit;
  sale.gasPrice = data.gasPrice;
  sale.handled = data.handled;
  sale.hideAllocation = data.hideAllocation;
  sale.hideProgress = data.hideProgress;
  sale.generatedStableDecimals = data.generatedStableDecimals;
  sale.generatedTokenDecimals = data.generatedTokenDecimals;
  sale.exchangeRate = data.exchangeRate;
  sale.minTokenPart = data.minTokenPart;

  return sale;
};

export const createSale = async (data: CreateSaleDto) => {
  const sale = dataToSale(data);

  const savedSale = await getRepository(Sale).save(sale);

  return savedSale.id;
};

export const updateSale = async (id: Sale['id'], data: UpdateSaleDto) => {
  const saleRepositiry = getRepository(Sale);
  const sale = await saleRepositiry.findOne({ where: { id } });

  if (!sale) throw new WrongParameterError(`sale doesn't exist`);

  const updatedSale = { ...sale, ...data } as Sale;

  await saleRepositiry.save(updatedSale);
};

export const deleteSale = async (id: Sale['id']) => {
  const saleRepositiry = getRepository(Sale);

  const sale = await saleRepositiry.findOne({ where: { id } });

  if (!sale) throw new WrongParameterError(`sale doesn't exist`);

  await saleRepositiry.delete(id);
};

export const deploySale = async (saleId: Sale['id']) => {
  const sale = await getRepository(Sale).findOne({ where: { id: saleId }, relations: ['project'] });

  if (!sale) throw new WrongParameterError('no sale' + saleId);

  const chain = await getChain(sale.project.network);

  console.log('start project cur');

  // const projectCurrencyDecimals: number = sale.project.projectCurrencyAddress
  //   ? await callStableContract('decimals', sale.project.projectCurrencyAddress, chain.node)
  //   : 18;

  // console.log('projectCurrencyDecimals', projectCurrencyDecimals);

  // let tokenDecimals = 0;

  // if (sale.project.projectType === 'IDO' && sale.project.tokenAddress) {
  //   tokenDecimals = await callStableContract('decimals', sale.project.tokenAddress, chain.node);
  // }

  // console.log('tokenDecimals ', tokenDecimals);

  // await getRepository(Project).update(sale.projectId, { projectCurrencyDecimals, tokenDecimals });

  const config = getConfig();

  const web3 = new Web3(chain.node);
  const transactionData = await callProjectContract(
    {
      contract: sale.project.projectAddress,
      method: ContractMethod.newTokenSale,
      params: {
        $1saleId: sale.id.toString(),
        $2tokenAddress: sale.project.tokenAddress as string,
        $3tokenHolder: sale.tokenHolder,
        $4tokenDecimals: sale.generatedTokenDecimals,
        $5stablecoin: sale.project.projectCurrencyAddress || '0x0000000000000000000000000000000000000000',
        $6stablecoinDecimals: sale.generatedStableDecimals,
        $7exchangeRate: sale.exchangeRate,
        $8totalSupply: BigInt(sale.totalSupply * Math.pow(10, sale.generatedTokenDecimals)),
        $9startDate: Math.round((sale.project.projectStartAt?.getTime() as number) / 1000),
        $10endDate: Math.round((sale.project.projectEndAt?.getTime() as number) / 1000),
        $11claimPeriods: sale.vesting.map((x) => {
          return [x.percentage, x.claimDate / 1000];
        }),
      },
    },
    'abi',
    chain.node,
    sale.project.projectType === 'INO',
  );

  const account = web3.eth.accounts.privateKeyToAccount(config.PRIVATE_KEY_FOR_DEPLOY);

  console.log('sign deploy sale transaction');

  const signedTransaction = await account.signTransaction({
    from: account.address,
    to: sale.project.projectAddress,
    gas: 5000000, // need to check
    // gasPrice: sale.project.network === 'BSC' ? 5 * 1e9 : 10 * 1e9,
    data: transactionData,
  });

  if (!signedTransaction.rawTransaction) throw new Error('Bad signedTransaction');

  console.log('start sending ', signedTransaction.transactionHash);
  const txResult = await web3.eth.sendSignedTransaction(signedTransaction.rawTransaction).catch((err) => {
    console.log(err);
    return err.receipt;
  });

  console.log(txResult);

  await getRepository(DeployHistory).save({
    saleId: sale.id,
    status: !!txResult.status,
    transactionHash: txResult.transactionHash,
  });

  return txResult;
};
