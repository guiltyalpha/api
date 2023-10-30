import { Contract } from '../../db/entity';
import { contractModel } from '../../db/models';
import { WrongParameterError } from '../errors';
import { UpdateTokenDto } from '../../db/types/interfaces/TokenDto';
import { CreateContractDto } from '../../db/types/interfaces/contractDto';

const dataToToken = (data: CreateContractDto) => {
  if (!data.chainId) throw new WrongParameterError('Chain id must be provided');
  if (!data.address) throw new WrongParameterError('Token address must be provided');
  if (!data.standard) throw new WrongParameterError('Token standard must be provided');

  const token = new Contract();

  token.logo = data.logo || null;
  token.name = data.name;
  token.symbol = data.symbol;
  token.investorId = null;
  token.chainId = data.chainId;
  token.address = data.address;
  token.standard = data.standard;
  token.type = data.type;
  token.isVerified = true;
  token.decimals = data.decimals || 18;

  return token;
};

export const getTokens = async () => {
  return await contractModel.getAll();
};

export const getToken = async (id: Contract['id']) => {
  return await contractModel.getById(id);
};

export const createToken = async (data: CreateContractDto) => {
  const token = dataToToken(data);

  const savedToken = await contractModel.create(token);
  return savedToken.id;
};

export const updateToken = async (id: Contract['id'], dataDto: UpdateTokenDto) => {
  const token = await contractModel.getById(id);

  if (!token) throw new WrongParameterError(`token doesn't exist`);

  const updatedToken = { ...token, ...dataDto } as Contract;
  await contractModel.update(updatedToken);
};

export const deleteToken = async (id: Contract['id']) => {
  const token = await contractModel.getById(id);

  if (!token) throw new WrongParameterError(`token doesn't exist`);

  return contractModel.delete(id);
};
