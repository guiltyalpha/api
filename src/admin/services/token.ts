import { Contract } from '../../db/entity';
import { investorModel, contractModel } from '../../db/models';
import { WrongParameterError } from '../errors';
import { getConfig } from '../config';
import { UpdateTokenDto } from '../../db/types/interfaces/TokenDto';
import { CreateContractDto } from '../../db/types/interfaces/contractDto';

const dataToToken = (data: CreateContractDto) => {
  const token = new Contract();
  const config = getConfig();
  if (data.logo) {
    token.logo = data.logo || config.DEFAULT_PARTNER_PROJECT_LOGO;
  }
  token.name = data.name;
  token.symbol = data.symbol;
  token.investorId = null;

  return token;
};

export const getTokens = async () => {
  return await contractModel.getAll();
};

export const getToken = async (id: Contract['id']) => {
  return await contractModel.getById(id);
};

export const createToken = async (data: CreateContractDto) => {
  const investor = data.investorId ? await investorModel.getByInvestorId(data.investorId) : null;
  const token = dataToToken(data);
  if (data.investorId) {
    const tokens = await contractModel.getTokensOfInvestor(data.investorId);
    const computeTokenOfInvestorIsExist = (token: Contract) => {
      if (token.name.toLowerCase() === data.name.toLowerCase()) return true;
      return token.symbol.toLowerCase() === data.symbol.toLowerCase();
    };
    if (tokens.some(computeTokenOfInvestorIsExist))
      throw new WrongParameterError(`Token with name: ${data.name} is already exist`);
  }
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
