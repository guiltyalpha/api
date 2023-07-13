import { Investor, Token } from '../../db/entity';
import { investorModel, tokenModel } from '../../db/models';
import { WrongParameterError } from '../errors';
import { getConfig } from '../config';
import { CreateTokenDto, UpdateTokenDto } from '../types/dto/TokenDto';

const dataToToken = (data: CreateTokenDto, investor?: Investor | null) => {
  const token = new Token();
  const config = getConfig();
  if (data.logo) {
    token.logo = data.logo || config.DEFAULT_PARTNER_PROJECT_LOGO;
  }
  token.name = data.name;
  token.symbol = data.symbol;
  token.investorId = data.investorId || null;
  if (investor) token.investor = investor;

  return token;
};

export const getTokens = async () => {
  return await tokenModel.getAll();
};

export const getToken = async (id: Token['id']) => {
  return await tokenModel.getById(id);
};

export const createToken = async (data: CreateTokenDto) => {
  const investor = data.investorId ? await investorModel.getByInvestorId(data.investorId) : null;
  const token = dataToToken(data, investor);
  if (data.investorId) {
    const tokens = await tokenModel.getTokensOfInvestor(data.investorId);
    const computeTokenOfInvestorIsExist = (token: Token) => {
      if (token.name.toLowerCase() === data.name.toLowerCase()) return true;
      return token.symbol.toLowerCase() === data.symbol.toLowerCase();
    };
    if (tokens.some(computeTokenOfInvestorIsExist))
      throw new WrongParameterError(`Token with name: ${data.name} is already exist`);
  }
  const savedToken = await tokenModel.create(token);
  return savedToken.id;
};

export const updateToken = async (id: Token['id'], dataDto: UpdateTokenDto) => {
  const token = await tokenModel.getById(id);

  if (!token) throw new WrongParameterError(`token doesn't exist`);

  const updatedToken = { ...token, ...dataDto } as Token;
  await tokenModel.update(updatedToken);
};

export const deleteToken = async (id: Token['id']) => {
  const token = await tokenModel.getById(id);

  if (!token) throw new WrongParameterError(`token doesn't exist`);

  return tokenModel.delete(id);
};
