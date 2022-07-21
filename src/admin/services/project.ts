import { getRepository } from 'typeorm';
import Web3 from 'web3';

import { getConfig } from '../config';
import { getChain } from '../../shared/chainId';

import { callProjectContract, ContractMethod } from '../../shared/contract';

import { Candidate } from './../../db/entity/Candidate';
import { DeployHistory } from '../../db/entity/DeployHistory';
import { HeroSection } from '../../db/entity/HeroSection';
import { Project } from '../../db/entity/Project';
import { Sale } from '../../db/entity/Sale';
import { SocialTask } from '../../db/entity/SocialTask';

import { CreateSocialTaskDto, UpdateSocialTaskDto } from './../types/dto/project/SocialTaskDto';
import { UpdateProjectDto } from './../types/dto/project/ProjectDto';
import { CreateProjectDto } from '../types/dto/project/ProjectDto';
import { CreateSaleDto, UpdateSaleDto, VestingItem } from '../types/dto/SaleDto';
import { CreateHeroSectionDto, UpdateHeroSectionDto } from '../types/dto/HeroSectionDto';
import { WrongParameterError } from '../errors';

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

const dataToProject = (data: CreateProjectDto) => {
  const project = new Project();
  project.avatar = data.avatar;
  project.backgroundImage = data.backgroundImage;
  project.media = data.media;
  project.projectAddress = data.projectAddress;
  project.projectCurrency = data.projectCurrency || null;
  project.projectEndAt = data.projectEndAt || null;
  project.projectStartAt = data.projectStartAt || null;
  project.projectType = data.projectType;
  project.projectDescription = data.projectDescription;
  project.projectName = data.projectName;
  project.subscribeEndAt = data.subscribeEndAt || null;
  project.subscribeStartAt = data.subscribeStartAt || null;
  project.tokenAddress = data.tokenAddress || null;
  project.tokenSymbol = data.tokenSymbol;
  project.shortDescription = data.shortDescription;
  project.previewImage = data.previewImage;
  project.participateButton = data.participateButton || null;
  project.showStickyMenu = data.showStickyMenu;
  project.projectCurrencyAddress = data.projectCurrencyAddress;
  project.projectCurrencyIcon = data.projectCurrencyIcon;
  project.network = data.network;
  project.linkTitle = data.linkTitle;
  project.whitelistProjectInfo = data.whitelistProjectInfo || null;
  project.whitelistBasicInfo = data.whitelistBasicInfo || null;

  return project;
};

const dataToSocialTask = (projectId: Project['id'], data: CreateSocialTaskDto) => {
  const task = new SocialTask();
  task.socialMedia = data.socialMedia;
  task.taskTitle = data.taskTitle;
  task.taskDescription = data.taskDescription;
  task.actionTitle = data.actionTitle;
  task.actionLink = data.actionLink;
  task.projectId = projectId;

  return task;
};

export const createProject = async (data: CreateProjectDto) => {
  const project = dataToProject(data);
  const savedProject = await getRepository(Project).save(project);

  if (data?.socialTasks) {
    await Promise.all(
      data.socialTasks.map(async (aSocialTask) => {
        return createSocialTask(savedProject.id, aSocialTask);
      }),
    );
  }

  return savedProject.id;
};

export const updateProject = async (id: Project['id'], data: UpdateProjectDto) => {
  const projectRepository = getRepository(Project);
  const project = await projectRepository.findOne({
    id,
  });
  const updatedProject = { ...project, ...data } as Project;
  await projectRepository.save(updatedProject);
};

export const deleteProject = (id: Project['id']) => {
  return getRepository(Project).update(id, { deletedAt: new Date() });
};

export const getSocialTasks = (projectId: Project['id']) => {
  return getRepository(SocialTask).find({ where: { projectId }, order: { id: 'ASC' } });
};

export const getWhitelistCandidates = (projectId: Project['id']) => {
  return getRepository(Candidate).find({ where: { projectId }, order: { id: 'ASC' } });
};

export const createSocialTask = async (projectId: Project['id'], socialTaskDto: CreateSocialTaskDto) => {
  const task = dataToSocialTask(projectId, socialTaskDto);
  await getRepository(SocialTask).save(task);
  return task.id;
};

export const updateSocialTask = async (
  projectId: Project['id'],
  socialTaskId: SocialTask['id'],
  data: UpdateSocialTaskDto,
) => {
  const socialTaskRepository = getRepository(SocialTask);
  const socialTask = await socialTaskRepository.findOne({
    id: socialTaskId,
    projectId,
  });
  const updatedSocialTask = { ...socialTask, ...data } as SocialTask;
  await socialTaskRepository.save(updatedSocialTask);
};

export const deleteSocialTask = (projectId: Project['id'], id: SocialTask['id']) => {
  return getRepository(SocialTask).delete({ projectId, id });
};

export const deleteSale = async (id: Sale['id']) => {
  await getRepository(Sale).delete(id);
};

export const createSale = async (data: CreateSaleDto) => {
  const sale = dataToSale(data);

  const savedSale = await getRepository(Sale).save(sale);

  return savedSale.id;
};

export const getProject = async (id: Project['id']) => {
  return getRepository(Project).findOne({ where: { id }, relations: ['sales', 'socialTasks'] });
};

export const updateSale = async (id: Sale['id'], data: UpdateSaleDto) => {
  const saleRepositiry = getRepository(Sale);
  const sale = await saleRepositiry.findOne({ where: { id } });

  const updatedSale = { ...sale, ...data } as Sale;

  await saleRepositiry.save(updatedSale);
};

const validateVestingAmount = (vesting: VestingItem[]) => {
  let commonVesting = 0;

  vesting.forEach((value) => {
    commonVesting += value.percentage;
  });

  if (commonVesting > 100) throw new WrongParameterError('Amount of vesting value more than 100%');
};

const dataToHeroSection = (heroDto: CreateHeroSectionDto) => {
  const hero = new HeroSection();

  hero.description = heroDto.description;
  hero.image = heroDto.image;
  hero.projectId = heroDto.projectId;
  hero.status = true;
  hero.priorityNumber = heroDto.priorityNumber;

  return hero;
};

const updatePriorityHeroSections = (
  heroSections: HeroSection[],
  heroSectionIdForMoving?: number,
  newPriorityNumber?: number,
) => {
  if (heroSectionIdForMoving && newPriorityNumber) {
    const heroSectionForMoving = heroSections.find(
      (aHeroSection) => aHeroSection.id === heroSectionIdForMoving,
    ) as HeroSection;

    const indexOfHeroSectionForMoving = heroSections.indexOf(heroSectionForMoving);
    // remove record from array
    heroSections.splice(indexOfHeroSectionForMoving, 1);
    // push record to new position
    heroSections.splice(newPriorityNumber - 1, 0, heroSectionForMoving);
  }

  // update other priority numbers
  for (let index = 0; index < heroSections.length; index++) {
    heroSections[index].priorityNumber = index + 1;
  }
  return heroSections;
};

const isNewHeroSectionHasSamePriority = (
  heroSections: HeroSection[],
  newHeroSectionPriorityNumber: HeroSection['priorityNumber'],
) => {
  return !!heroSections.find((aHeroSection) => aHeroSection.priorityNumber === newHeroSectionPriorityNumber);
};

export const getHeroSections = () => {
  const heroSectionRepository = getRepository(HeroSection);

  return heroSectionRepository.find({ order: { priorityNumber: 'ASC' } });
};

export const createHeroSection = async (heroDto: CreateHeroSectionDto) => {
  const heroSectionRepository = getRepository(HeroSection);

  const heroSections = await heroSectionRepository.find({ order: { priorityNumber: 'ASC' } });

  const isHeroExist = !!heroSections.find((aHeroSection) => aHeroSection.projectId === heroDto.projectId);

  if (isHeroExist) {
    throw new WrongParameterError('HeroSection with this projectId has already existed');
  }

  const newHeroSection = dataToHeroSection(heroDto);

  if (heroSections.length === 0 && heroDto.priorityNumber !== 1)
    throw new WrongParameterError('priorityNumber value is wrong, must be 1');

  if (isNewHeroSectionHasSamePriority(heroSections, heroDto.priorityNumber)) {
    const savedHeroSection = await heroSectionRepository.save(newHeroSection);
    heroSections.push(savedHeroSection);
    const updatedHeroSections = updatePriorityHeroSections(
      heroSections,
      savedHeroSection.id,
      savedHeroSection.priorityNumber,
    );
    await heroSectionRepository.save(updatedHeroSections);
    return newHeroSection.id;
  }

  if (heroDto.priorityNumber < 1 || heroDto.priorityNumber > heroSections.length + 1)
    throw new WrongParameterError('priorityNumber value is wrong, must be subsequence');

  await heroSectionRepository.save(newHeroSection);
  return newHeroSection.id;
};

export const updateHeroSection = async (heroSectionId: number, heroDto: UpdateHeroSectionDto) => {
  const heroSectionRepository = getRepository(HeroSection);

  const heroSections = await heroSectionRepository.find({ order: { priorityNumber: 'ASC' } });

  const heroSection = heroSections.find((aHeroSection) => aHeroSection.id === heroSectionId);

  if (!heroSection) {
    throw new WrongParameterError('HeroSection with this heroSectionId does not exist');
  }

  if (heroDto.priorityNumber && (heroDto.priorityNumber < 1 || heroDto.priorityNumber > heroSections.length))
    throw new WrongParameterError('priorityNumber value is wrong, must be subsequence');

  const isPriorityNumberChanged = heroDto.priorityNumber !== heroSection.priorityNumber;

  if (!isPriorityNumberChanged) {
    const updatedHeroSection = { ...heroSection, ...heroDto } as HeroSection;
    await heroSectionRepository.save(updatedHeroSection);
    return;
  }

  const indexOfHeroSection = heroSections.indexOf(heroSection);
  heroSections[indexOfHeroSection] = { ...heroSections[indexOfHeroSection], ...heroDto } as HeroSection;
  const updatedHeroSections = updatePriorityHeroSections(
    heroSections,
    heroSectionId,
    heroSections[indexOfHeroSection].priorityNumber,
  );

  await heroSectionRepository.save(updatedHeroSections);
};

export const deleteHeroSection = async (heroSectionId: number) => {
  const heroSectionRepository = getRepository(HeroSection);

  await heroSectionRepository.delete({ id: heroSectionId });

  const heroSections = await heroSectionRepository.find({ order: { priorityNumber: 'ASC' } });

  const updatedHeroSections = updatePriorityHeroSections(heroSections);

  await heroSectionRepository.save(updatedHeroSections);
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


  const transactionData = await callProjectContract(
    {
      contract: sale.project.projectAddress,
      method: ContractMethod.getVestingPeriods,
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
  // getVestingPeriods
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
