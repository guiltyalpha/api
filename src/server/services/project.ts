import Web3 from 'web3';
import { getRepository, IsNull } from 'typeorm';

import { Project } from '../../db/entity/Project';
import { GetProject, GetProjects } from '../../shared/interfaces';
import { getConfig } from '../config';
import { GenerateTransactionHashDto } from '../types/dto/GenerateTransactionHashDto';
import { callContract, ContractMethod } from '../../shared/contract';
import { generateS3Path } from './generateS3Path';
import { HeroSection } from '../../db/entity/HeroSection';

export const getProjects = async (): Promise<GetProjects[]> => {
  const projects = await getRepository(Project).find({
    where: { deletedAt: IsNull() },
    order: { projectStartAt: 'ASC' },
  });

  const formatedProject = projects.map((x) => {
    const resp: GetProjects = {
      id: x.id,
      hardcap: x.hardCap,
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

const getChainId = (projectCurrency: string | null) => {
  const ETH_CHAIN_ID = 1;
  const BSC_CHAIN_ID = 56;

  if (!projectCurrency) return ETH_CHAIN_ID;

  if (['BUSD'].includes(projectCurrency)) return BSC_CHAIN_ID;

  if (['ETH'].includes(projectCurrency)) return ETH_CHAIN_ID;

  return ETH_CHAIN_ID;
};

export const getProject = async (id: Project['id']): Promise<GetProject> => {
  const { S3_BUCKET } = getConfig();

  const project = await getRepository(Project).findOneOrFail({ where: { id, deletedAt: IsNull() } });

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
    hardcap: project.hardCap,
    isNFT: project.projectType === 'INO',
    maxAllocation: project.maxAllocation,
    minAllocation: project.minAllocation,
    pricePerToken: project.pricePerToken,
    projectCurrency: project.projectCurrency,
    projectCurrencyAddress: project.projectCurrency === 'ETH' ? null : '0xe9e7cea3dedca5984780bafc599bd69add087d56', //BUSD
    tokenAvatar: generateS3Path(project.avatar),
    tokenSymbol: project.tokenSymbol,
    projectAddress: project.projectAddress,
    showStickyMenu: project.showStickyMenu,
    chainId: getChainId(project.projectCurrency),
  };

  return resp;
};

export const getTransactionData = async (transactionDto: GenerateTransactionHashDto, projectId: Project['id']) => {
  const project = await getRepository(Project).findOneOrFail({ where: { id: projectId } });

  const messageHash = await callContract(
    {
      contract: project.projectAddress,
      method: ContractMethod.getMessageHash,
      params: {
        $1investorWallet: transactionDto.wallet,
        $2amount: transactionDto.amount,
        $3price: project.pricePerToken,
        $4saleName: project.projectName,
      },
    },
    'call',
  );

  const signatureData = getSignature(messageHash);

  const verifyResult = await callContract(
    {
      contract: project.projectAddress,
      method: ContractMethod.verify,
      params: {
        $1mainAddress: signatureData.signWallet,
        $2investorWallet: transactionDto.wallet,
        $3amount: transactionDto.amount,
        $4price: project.pricePerToken,
        $5saleName: project.projectName,
        $6signature: signatureData.signature,
      },
    },
    'call',
  );

  if (!verifyResult) throw new Error('verifyResult false');

  return messageHash;
};

const getSignature = (messageHash: string) => {
  const config = getConfig();

  const web3 = new Web3(config.ETH_NODE);

  const account = web3.eth.accounts.privateKeyToAccount(config.WALLET_PRIVATE_KEY);

  const signature = account.sign(messageHash).signature;

  return { signature, signWallet: account.address };
};

export const heroSection = async () => {
  const hero = await getRepository(HeroSection).findOne({ status: true });

  if (!hero) return { success: false };

  hero.image = generateS3Path(hero.image);

  return hero;
};
