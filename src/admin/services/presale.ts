import { getRepository } from 'typeorm';
import { Presale } from '../../db/entity/Presale';
import { CreatePresaleDto } from '../types/dto/CreatePresaleDto';

export const createPresale = async (data: CreatePresaleDto) => {
  const presale = new Presale();
  presale.accessType = data.accessType;
  presale.avatar = data.avatar;
  presale.backgroundImage = data.backgroundImage;
  presale.creatorName = data.creatorName;
  presale.hardCap = data.hardCap;
  presale.maxAllocation = data.maxAllocation;
  presale.media = data.media;
  presale.minAllocation = data.minAllocation;
  presale.presaleAddress = data.presaleAddress;
  presale.presaleCurrency = data.presaleCurrency;
  presale.presaleEndAt = data.presaleEndAt;
  presale.presaleStartAt = data.presaleStartAt;
  presale.presaleType = data.presaleType;
  presale.projectDescription = data.projectDescription;
  presale.projectName = data.projectName;
  presale.status = data.status;
  presale.subscribeEndAt = data.subscribeEndAt;
  presale.subscribeStartAt = data.subscribeStartAt;
  presale.tierCondition = data.tierCondition;
  presale.tokenAddress = data.tokenAddress;
  presale.tokenSymbol = data.tokenSymbol;
  presale.totalSupply = data.totalSupply;
  presale.vesting = data.vesting;

  const savedPresale = await getRepository(Presale).save(presale);

  return savedPresale.id;
};
