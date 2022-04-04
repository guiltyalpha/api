import { getRepository, In, Not } from 'typeorm';
import Web3 from 'web3';
import { DeployHistory } from '../../db/entity/DeployHistory';

import { HeroSection } from '../../db/entity/HeroSection';
import { Project } from '../../db/entity/Project';
import { getChain } from '../../shared/chainId';
import { callContract, ContractMethod } from '../../shared/contract';
import { getConfig } from '../config';
import { CreateProjectDto } from '../types/dto/CreateProjectDto';
import { HeroSectionDto } from '../types/dto/HeroSectionDto';

const dataToProject = (data: CreateProjectDto) => {
  const project = new Project();
  project.accessType = data.accessType;
  project.avatar = data.avatar;
  project.backgroundImage = data.backgroundImage;
  project.creatorName = data.creatorName;
  project.hardCap = data.hardCap;
  project.maxAllocation = data.maxAllocation;
  project.media = data.media;
  project.minAllocation = data.minAllocation;
  project.projectAddress = data.projectAddress;
  project.projectCurrency = data.projectCurrency;
  project.projectEndAt = data.projectEndAt;
  project.projectStartAt = data.projectStartAt;
  project.projectType = data.projectType;
  project.projectDescription = data.projectDescription;
  project.projectName = data.projectName;
  project.status = data.status;
  project.subscribeEndAt = data.subscribeEndAt;
  project.subscribeStartAt = data.subscribeStartAt;
  project.tierCondition = data.tierCondition;
  project.tokenAddress = data.tokenAddress;
  project.tokenSymbol = data.tokenSymbol;
  project.totalSupply = data.totalSupply;
  project.vesting = data.vesting;
  project.shortDescription = data.shortDescription;
  project.previewImage = data.previewImage;
  project.participateButton = data.participateButton;
  project.tokenHolder = data.tokenHolder;
  project.showStickyMenu = data.showStickyMenu;
  project.projectCurrencyAddress = data.projectCurrencyAddress;
  project.projectCurrencyIcon = data.projectCurrencyIcon;
  project.pricePerToken = data.pricePerToken;

  return project;
};

export const createProject = async (data: CreateProjectDto) => {
  const project = dataToProject(data);

  const savedProject = await getRepository(Project).save(project);

  return savedProject.id;
};

export const deleteProject = async (id: Project['id']) => {
  await getRepository(Project).update(id, { deletedAt: new Date() });
};

export const getProject = async (id: Project['id']) => {
  const project = await getRepository(Project).findOne(id);

  return project;
};

export const updateProject = async (id: Project['id'], data: CreateProjectDto) => {
  const project = dataToProject(data);

  await getRepository(Project).update(id, project);
};

export const createHeroSection = async (heroDto: HeroSectionDto) => {
  const heroExist = await getRepository(HeroSection).findOne({ where: { projectId: heroDto.projectId } });

  const hero = new HeroSection();

  hero.description = heroDto.description;
  hero.image = heroDto.image;
  hero.projectId = heroDto.projectId;
  hero.status = true;

  if (heroExist) {
    await getRepository(HeroSection).update(heroExist.id, hero);
  } else {
    const res = await getRepository(HeroSection).save(hero);
    await getRepository(HeroSection).update({ id: Not(In([res.id])) }, { status: false });
  }
};

export const deployProject = async (projectId: Project['id']) => {
  const project = await getRepository(Project).findOne({ where: { id: projectId } });

  if (!project) throw new Error('no project' + projectId);

  const chain = getChain(project.projectCurrency);

  const transactionData = await callContract(
    {
      contract: project.projectAddress,
      method: ContractMethod.newTokenSale,
      params: {
        $1saleId: project.id.toString(),
        $2tokenAddress: project.tokenAddress as string, //add validation
        $3stablecoin: project.projectCurrencyAddress || '0x0000000000000000000000000000000000000000',
        $4tokenHolder: project.tokenHolder,
        $5totalSupply: project.totalSupply,
        $6tokenPrice: project.pricePerToken,
        $7startDate: project.projectStartAt?.getTime() as number,
        $8endDate: project.projectEndAt?.getTime() as number,
        $9claimPeriods: project.vesting, //add validation
        $10IsNFT: project.projectType === 'INO',
      },
    },
    'abi',
    chain.node,
  );

  const config = getConfig();

  const web3 = new Web3(chain.node);

  const account = web3.eth.accounts.privateKeyToAccount(config.PRIVATE_KEY_FOR_DEPLOY);

  const gasPrice = await web3.eth.getGasPrice();

  const signedTransaction = await account.signTransaction({
    from: account.address,
    to: project.projectAddress,
    gas: 500000,
    gasPrice,
    data: transactionData,
  });

  console.log('transaction signed');

  if (!signedTransaction.rawTransaction) throw new Error('Bad signedTransaction');

  const txResult = await web3.eth.sendSignedTransaction(signedTransaction.rawTransaction).catch((err) => err.receipt);

  console.log(txResult);

  await getRepository(DeployHistory).save({
    projectId: project.id,
    status: !!txResult.status,
    transactionHash: txResult.transactionHash,
  });

  return txResult;
};
