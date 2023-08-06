import Web3 from 'web3';
import { AbiItem } from 'web3-utils';
import { getRepository, IsNull } from 'typeorm';
import * as correlator from 'correlation-id';

import { SocialTask } from './../../db/entity/SocialTask';
import { Project } from '../../db/entity/Project';
import { Sale } from '../../db/entity/Sale';
import { HeroSection } from '../../db/entity/HeroSection';

import { ERC721ABI } from '../config/contractsData/ERC721ABI';
import { callProjectContract, ContractMethod } from './contract';
import { getTokenSaleinfo } from './contractsCalls';

import {
  GetProject,
  GetProjects,
  GetProjectStatus,
  HeroSectionData,
  ProjectStatus,
  WhitelistForProject,
} from '../../db/types/interfaces/interface-index';

import { getConfig } from '../config';

import { GenerateTransactionHashDto } from '../../db/types/interfaces/GenerateTransactionHashDto';
import { SaveFulfilledAllocationForSaleDto } from '../../db/types/interfaces/SaveFulfilledAllocationForSaleDto';

import { getChain } from './chainId';
import { logger } from './logger';
import { getPrecision } from '../helpers/getPrecision';

import { generateS3Path } from './generateS3Path';
import { checkIsCandidateInWhitelist } from './whitelist';
import { checkIsTransactionTokenCorrect, generateTransactionToken, saveTransactionToken } from './authToken';
import { BadRequestError, BadRequestErrorKeys, UnauthorizedError, UnauthorizedErrorKeys } from '../errors';

const log = logger(__filename);

export const getProjects = async (): Promise<GetProjects[]> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getProjects' });
  $log.trace('getProjects');

  const projects = await getRepository(Project).find({
    where: { deletedAt: IsNull() },
    order: { projectStartAt: 'ASC' },
    relations: ['sales'],
  });

  return projects.map((aProject) => {
    const returnedProject: GetProjects = {
      id: aProject.id,
      hardcap: aProject.sales
        .filter((aSale) => aSale.deletedAt === null)
        .reduce(
          (previousValue, currentValue) =>
            previousValue + (currentValue[aProject.projectType === 'IDO' ? 'hardCap' : 'totalSupply'] || 0),
          0,
        ),

      projectCurrency: isNftProject(aProject) ? 'NFT' : aProject.projectCurrency,
      projectEndAt: aProject.projectEndAt,
      projectStartAt: aProject.projectStartAt,
      projectName: aProject.projectName,
      subscribeEndAt: aProject.subscribeEndAt,
      subscribeStartAt: aProject.subscribeStartAt,
      shortDescription: aProject.shortDescription,
      previewImage: generateS3Path(aProject.previewImage),
      linkTitle: aProject.linkTitle,
      status: getProjectStatusForHomeAndProjectPage(aProject),
      network: aProject.network,
      isNFT: isNftProject(aProject),
    };

    return returnedProject;
  });
};

export const getNftGasLimmit = async (sale: Sale, node: string, amount: number): Promise<number> => {
  const tokenSaleinfo = await getTokenSaleinfo(sale, node);

  const tokenAddress = tokenSaleinfo[0];
  const tokenHolderAddress = tokenSaleinfo[1];

  const web3 = new Web3(node);
  const erc721Contract = new web3.eth.Contract(ERC721ABI as AbiItem[], tokenAddress);
  const tokenBalance = await erc721Contract.methods.balanceOf(tokenHolderAddress).call();
  let generalGasLimit = 1800000 + (amount - 1) * 40000 + parseInt(tokenBalance) * 5500;

  if (sale.vesting.length == 1 && sale.vesting[0].claimDate == 0) {
    const claimungGas = 100000 + (amount - 1) * 60000 + parseInt(tokenBalance) * 5500;
    generalGasLimit = generalGasLimit + claimungGas;
  }
  return generalGasLimit;
};

export const getProjectsStatuses = async (): Promise<GetProjectStatus[]> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getProjectsStatuses' });
  $log.trace('getProjectsStatuses');

  const projects = await getRepository(Project).find({
    where: { deletedAt: IsNull() },
    order: { projectStartAt: 'ASC' },
    relations: ['sales'],
  });

  return projects.map((project) => {
    const resp: GetProjectStatus = {
      id: project.id,
      status: getProjectStatusForHomeAndProjectPage(project),
    };

    return resp;
  });
};

export const getProject = async (linkTitle: Project['linkTitle']): Promise<GetProject> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getProject' });
  $log.trace({ props: { linkTitle } }, 'getProject');

  const { S3_BUCKET } = getConfig();

  const project = await getRepository(Project).findOneOrFail({
    where: { linkTitle, deletedAt: IsNull() },
  });

  const sales = await getRepository(Sale).find({
    where: { projectId: project.id, deletedAt: IsNull() },
    order: { pricePerToken: 'ASC' },
  });

  const chain = await getChain(project.network);

  const resp: GetProject = {
    backgroundImage: generateS3Path(project.backgroundImage),
    id: project.id,
    media: Array.isArray(project.media) ? project.media : [project.media],
    projectDescription: project.projectDescription,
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
    chainId: chain.chainId,
    projectCurrencyIcon: generateS3Path(project.projectCurrencyIcon),
    status: getProjectStatusForHomeAndProjectPage(project),
    sales: sales.map((aSale) => {
      return {
        id: aSale.id,
        totalSupply: aSale.totalSupply,
        headImage: generateS3Path(aSale.headImage),
        hardCap: project.projectType === 'IDO' ? aSale.hardCap : aSale.totalSupply,
        minAllocation: aSale.minAllocation,
        maxAllocation: aSale.maxAllocation,
        pricePerToken: aSale.pricePerToken,
        hideAllocation: aSale.hideAllocation,
        hideProgress: aSale.hideProgress,
        precision: getPrecision(aSale.minTokenPart),
        fulfilledAllocation: aSale.fulfilledAllocation,
      };
    }),
    withWhitelist: isWhitelistingFieldsExisted(project),
  };

  return resp;
};

const isWhitelistingFieldsExisted = (data: Project) => {
  let result = true;
  ['subscribeEndAt', 'subscribeStartAt', 'whitelistProjectInfo', 'whitelistBasicInfo'].forEach((key) => {
    if (!data[key]) result = false;
  });

  return result;
};

export const saveFulfilledAllocationForSale = async (
  saveFulfilledAllocationDto: SaveFulfilledAllocationForSaleDto,
  id: Sale['id'],
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'saveFulfilledAllocationForSale' });
  $log.trace({ props: { saveFulfilledAllocationDto } }, 'save fulfilledAllocation For Sale');

  const isTokenCorrect = await checkIsTransactionTokenCorrect(saveFulfilledAllocationDto.transactionToken);

  if (!isTokenCorrect) throw new UnauthorizedError(UnauthorizedErrorKeys.WrongToken, 'Token is wrong');

  const saleRepository = getRepository(Sale);
  const sale = await saleRepository.findOneOrFail({ where: { id }, relations: ['project'] });
  if (saveFulfilledAllocationDto.fulfilledAllocation) {
    sale.fulfilledAllocation = saveFulfilledAllocationDto.fulfilledAllocation;
  } else {
    const chain = await getChain(sale.project.network);
    const tokenSaleinfo = await getTokenSaleinfo(sale, chain.node);

    const fulfilledAllocation = tokenSaleinfo[7];
    sale.fulfilledAllocation = fulfilledAllocation;
  }

  await saleRepository.save(sale);
};

export const getWhitelistForProject = async (linkTitle: Project['linkTitle']): Promise<WhitelistForProject> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getWhitelistForProject' });
  $log.trace({ props: { linkTitle } }, 'getWhitelistForProject');

  const project = await getRepository(Project).findOneOrFail({
    where: { linkTitle, deletedAt: IsNull() },
  });

  const socialTasks = await getRepository(SocialTask).find({
    where: { projectId: project.id },
    order: {
      id: 'ASC',
    },
  });

  return {
    projectId: project.id,
    projectName: project.projectName,
    projectInfo: project.whitelistProjectInfo,
    basicInfo: project.whitelistBasicInfo,
    socialTasks,
  };
};

export const getProjectStatus = async (projectId: Project['id']): Promise<GetProjectStatus> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getProjectStatus' });
  $log.trace('getProjectStatus');

  const project = await getRepository(Project).findOneOrFail({
    where: { id: projectId, deletedAt: IsNull() },
  });
  const resp: GetProjectStatus = {
    id: projectId,
    status: getProjectStatusForHomeAndProjectPage(project),
  };
  return resp;
};

export const getTransactionData = async (transactionDto: GenerateTransactionHashDto, saleId: Sale['id']) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getTransactionData' });
  $log.trace({ props: { transactionDto } }, 'getTransactionData');

  const sale = await getRepository(Sale).findOneOrFail({ where: { id: saleId }, relations: ['project'] });

  if (isProjectHasWhitelist(sale.project)) {
    const { isWalletWhitelisted } = await checkIsCandidateInWhitelist({
      wallet: transactionDto.wallet,
      projectId: sale.projectId,
    });
    if (!isWalletWhitelisted)
      throw new BadRequestError(
        BadRequestErrorKeys.NotValidDataProvided,
        'wallet is not whitelisted in project with whitelist',
      );
  }

  const chain = await getChain(sale.project.network);

  const precision = getPrecision(sale.minTokenPart);

  const amount = precision == 0 ? transactionDto.amount : Math.floor(transactionDto.amount * Math.pow(10, precision));

  const maxAmount =
    precision == 0
      ? sale.maxAllocation
      : Math.floor((sale.maxAllocation / sale.pricePerToken) * Math.pow(10, precision));

  const messageHash = await callProjectContract(
    {
      contract: sale.project.projectAddress,
      method: ContractMethod.getMessageHash,
      params: {
        $1investorWallet: transactionDto.wallet,
        $2amount: amount,
        $3maxAmount: maxAmount,
        $4saleId: sale.id.toString(),
      },
    },
    'call',
    chain.node,
    sale.project.projectType === 'INO',
  );

  const signatureData = getSignature(messageHash, chain.node);

  const transactionData = await callProjectContract(
    {
      contract: sale.project.projectAddress,
      method: ContractMethod.participate,
      params: {
        $1amount: amount,
        $2maxAmount: maxAmount,
        $3saleId: sale.id.toString(),
        $4signature: signatureData.signature,
      },
    },
    'abi',
    chain.node,
    sale.project.projectType === 'INO',
  );

  const transactionToken = generateTransactionToken();
  await saveTransactionToken(transactionToken);
  return {
    transactionData,
    gasLimit: sale.project.projectType === 'IDO' ? sale.gasLimit : await getNftGasLimmit(sale, chain.node, amount),
    gasPrice: sale.gasPrice,
    transactionToken,
  };
};

const isProjectHasWhitelist = (project: Project) => {
  return !!project.whitelistBasicInfo;
};

export const isNftProject = (aProject: Project) => {
  return aProject.projectType === 'INO';
};

const getSignature = (messageHash: string, node: string) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getSignature' });
  $log.trace('getSignature');

  const config = getConfig();

  const web3 = new Web3(node);

  const account = web3.eth.accounts.privateKeyToAccount(config.PRIVATE_KEY_FOR_SIGN);

  const signature = account.sign(messageHash).signature;

  return { signature, signWallet: account.address };
};

export const heroSection = async () => {
  const $log = log.child({ traceId: correlator.getId(), method: 'heroSection' });
  $log.trace('heroSection');

  const heroSections = await getRepository(HeroSection).find({ where: { status: true }, relations: ['project'] });

  if (!heroSections.length) return { success: false };

  return heroSections.map((aHeroSection) => {
    return {
      image: generateS3Path(aHeroSection.image),
      projectId: aHeroSection.projectId,
      projectName: aHeroSection.project?.projectName,
      description: aHeroSection.description,
      linkTitle: aHeroSection.project?.linkTitle,
      priorityNumber: aHeroSection.priorityNumber,
      status: aHeroSection.status,
      createdAt: aHeroSection.createdAt.toISOString(),
      updatedAt: aHeroSection.updatedAt.toISOString(),
    } as HeroSectionData;
  });
};

const getProjectStatusForHomeAndProjectPage = (project: Project): ProjectStatus | null => {
  const now = new Date();

  if (
    project.subscribeEndAt &&
    project.subscribeStartAt &&
    project.subscribeEndAt > now &&
    project.subscribeStartAt < now
  ) {
    return ProjectStatus.OpenWhitelisting;
  }

  if (project.subscribeEndAt && project.subscribeEndAt < now) {
    return ProjectStatus.ClosedWhitelisting;
  }

  if (project.projectStartAt && project.projectEndAt && project.projectStartAt < now && project.projectEndAt > now) {
    return ProjectStatus.Sale;
  }

  if (project.projectEndAt && project.projectEndAt < now) return ProjectStatus.Ended;

  return null;
};
