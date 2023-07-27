import { investorModel, tokenModel } from '../../../db/models';
import { Investor, Token } from '../../../db/entity';
import { getConfig } from '../../config';
import { CreateTokenDto } from '../../../db/types/interfaces/token';
import { ConflictError, ConflictErrorKeys } from '../../errors';

export const createToken = async (data: CreateTokenDto, investorId: number) => {
  const investor = (await investorModel.getByInvestorId(investorId)) as Investor;
  const token = dataToToken(data, investor);
  const tokens = await tokenModel.getTokensOfInvestor(investorId);
  const computeTokenOfInvestorIsExist = (token: Token) => token.symbol.toLowerCase() === data.symbol.toLowerCase();

  if (tokens.some(computeTokenOfInvestorIsExist))
    throw new ConflictError(ConflictErrorKeys.TokenAlreadyExists, `Token ${data.symbol} is already exist`);
  const savedToken = await tokenModel.create(token);
  return savedToken.id;
};

const dataToToken = (data: CreateTokenDto, investor: Investor) => {
  const token = new Token();
  const config = getConfig();
  if (data.logo) {
    token.logo = data.logo || config.DEFAULT_PARTNER_PROJECT_LOGO;
  }
  token.name = data.name || '';
  token.symbol = data.symbol;
  token.investorId = investor?.id || null;
  if (investor) token.investor = investor;
  token.type = data.type;

  return token;
};
