import { getRepository } from 'typeorm';
import { Token } from '../../db/entity/Token';
import { WrongParameterError } from '../errors';
import { UpdateTokenkDto, CreateTokenkDto } from '../types/dto/TokenkDto';

export const getTokens = async () => {
  return getRepository(Token).find();
};

export const createToken = async (createTokenDto: CreateTokenkDto) => {
  const token = new Token();

  token.name = createTokenDto.name;
  token.symbol = createTokenDto.symbol;

  const savedToken = await getRepository(Token).save(token);
  return savedToken.id;
};

export const updateToken = async (id: Token['id'], updateTokenDto: UpdateTokenkDto) => {
  const tokenRepository = getRepository(Token);
  const token = await tokenRepository.findOne({
    id,
  });

  if (!token) throw new WrongParameterError(`token doesn't exist`);

  const updatedToken = { ...token, ...updateTokenDto } as Token;
  await tokenRepository.save(updatedToken);
};

export const deleteToken = async (id: Token['id']) => {
  const token = await getRepository(Token).findOne(id);

  if (!token) throw new WrongParameterError(`token doesn't exist`);

  return getRepository(Token).delete({ id });
};
