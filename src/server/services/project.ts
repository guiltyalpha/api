import Web3 from 'web3';
import { getRepository, IsNull } from 'typeorm';

import { Project } from '../../db/entity/Project';
import { GetProject, GetProjects } from '../../shared/interfaces';
import { getConfig } from '../config';
import { GenerateTransactionHashDto } from '../types/dto/GenerateTransactionHashDto';
import { callContract, ContractMethod } from '../../shared/contract';
import { generateS3Path } from './generateS3Path';
import { HeroSection } from '../../db/entity/HeroSection';
import { getChain } from '../../shared/chainId';
import { Sale } from '../../db/entity/Sale';

export const getProjects = async (): Promise<GetProjects[]> => {
  const projects = await getRepository(Project).find({
    where: { deletedAt: IsNull() },
    order: { projectStartAt: 'ASC' },
    relations: ['sales'],
  });

  const formatedProject = projects.map((x) => {
    const resp: GetProjects = {
      id: x.id,
      hardcap: x.sales.reduce((previousValue, currentValue) => previousValue + (currentValue.hardCap || 0), 0),
      projectCurrency: x.projectCurrency,
      projectEndAt: x.projectEndAt,
      projectStartAt: x.projectStartAt,
      projectName: x.projectName,
      subscribeEndAt: x.subscribeEndAt,
      subscribeStartAt: x.subscribeStartAt,
      shortDescription: x.shortDescription,
      previewImage: generateS3Path(x.previewImage),
    };

    return resp;
  });
  return formatedProject;
};

export const getProject = async (id: Project['id']): Promise<GetProject> => {
  const { S3_BUCKET } = getConfig();

  const project = await getRepository(Project).findOneOrFail({
    where: { id, deletedAt: IsNull() },
    relations: ['sales'],
  });

  const chain = getChain(project.network);

  const resp: GetProject = {
    backgroundImage: generateS3Path(project.backgroundImage),
    id: project.id,
    media: project.media,
    projectDescription: project.projectDescription,
    //  project.projectDescription.map((x) => {
    //   if (x.type !== 'image') return x;

    //   x.content = generateS3Path(x.content as string);

    //   return x;
    // }),
    projectName: project.projectName,
    shortDescription: project.shortDescription,
    subscribeEndAt: project.subscribeEndAt,
    subscribeStartAt: project.subscribeStartAt,
    projectStartAt: project.projectStartAt,
    projectEndAt: project.projectEndAt,
    participateButton: project.participateButton,
    bucket: S3_BUCKET,
    isNFT: project.projectType === 'INO',
    projectCurrency: project.projectCurrency,
    projectCurrencyAddress: project.projectCurrencyAddress,
    tokenAvatar: generateS3Path(project.avatar),
    tokenSymbol: project.tokenSymbol,
    projectAddress: project.projectAddress,
    showStickyMenu: project.showStickyMenu,
    chainId: chain.chaindId,
    projectCurrencyIcon: project.projectCurrencyIcon,
    node: chain.node,
    sales: project.sales.map((x) => {
      return {
        id: x.id,
        totalSupply: x.totalSupply,
        headImage: generateS3Path(x.headImage),
        hardCap: x.hardCap,
        minAllocation: x.minAllocation,
        maxAllocation: x.maxAllocation,
        pricePerToken: x.pricePerToken,
      };
    }),
  };

  return resp;
};

export const getTransactionData = async (transactionDto: GenerateTransactionHashDto, saleId: Sale['id']) => {
  const sale = await getRepository(Sale).findOneOrFail({ where: { id: saleId }, relations: ['project'] });

  const chain = getChain(sale.project.network);

  // console.log(chain);

  const messageHash = await callContract(
    {
      contract: sale.project.projectAddress,
      method: ContractMethod.getMessageHash,
      params: {
        $1investorWallet: transactionDto.wallet,
        $2amount: transactionDto.amount,
        $3maxAmount: sale.maxAllocation,
        $4saleId: sale.id.toString(),
      },
    },
    'call',
    chain.node,
  );

  console.log(transactionDto);
  console.log(messageHash);

  const signatureData = getSignature(messageHash, chain.node);
  console.log(signatureData);

  const transactionData = await callContract(
    {
      contract: sale.project.projectAddress,
      method: ContractMethod.participate,
      params: {
        $1amount: transactionDto.amount,
        $2maxAmount: sale.maxAllocation,
        $3saleId: sale.id.toString(),
        $4signature: signatureData.signature,
      },
    },
    'abi',
    chain.node,
  );

  // console.log(messageHash);

  // const verifyResult = await callContract(
  //   {
  //     contract: project.projectAddress,
  //     method: ContractMethod.verify,
  //     params: {
  //       $1mainAddress: signatureData.signWallet,
  //       $2investorWallet: transactionDto.wallet,
  //       $3amount: transactionDto.amount,
  //       $4price: project.pricePerToken,
  //       $5saleName: project.projectName,
  //       $6signature: signatureData.signature,
  //     },
  //   },
  //   'call',
  //   chain.node,
  // );

  // if (!verifyResult) throw new Error('verifyResult false');

  return transactionData;
};

const getSignature = (messageHash: string, node: string) => {
  const config = getConfig();

  const web3 = new Web3(node);

  const account = web3.eth.accounts.privateKeyToAccount(config.PRIVATE_KEY_FOR_SIGN);

  const signature = account.sign(messageHash).signature;

  return { signature, signWallet: account.address };
};

export const heroSection = async () => {
  const hero = await getRepository(HeroSection).findOne({ status: true });

  if (!hero) return { success: false };

  hero.image = generateS3Path(hero.image);

  return hero;
};
