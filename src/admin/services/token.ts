import { Token } from '../../db/entity';
import { tokenModel } from '../../db/models';
import { WrongParameterError } from '../errors';
import { CreateUpdateTokenDto } from '../types/dto/TokenDto';
import { getConfig } from '../config';

const dataToToken = (data: CreateUpdateTokenDto) => {
  const token = new Token();
  const config = getConfig();
  if (data.logo) {
    token.logo = data.logo || config.DEFAULT_PARTNER_PROJECT_LOGO;
  }
  token.name = data.name;
  token.symbol = data.symbol;

  return token;
};

export const getTokens = async () => {
  return await tokenModel.getAll();
};

export const getToken = async (id: Token['id']) => {
  return await tokenModel.getById(id);
};

export const createToken = async (data: CreateUpdateTokenDto) => {
  const token = dataToToken(data);
  const savedToken = await tokenModel.create(token);
  return savedToken.id;
};

export const updateToken = async (id: Token['id'], dataDto: CreateUpdateTokenDto) => {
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
