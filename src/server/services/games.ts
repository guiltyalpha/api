import { createHash } from 'crypto';
import { investorModel, tokensStorageHistoryModel } from '../../db/models';
import { sign } from 'jsonwebtoken';
import { getConfig } from '../config';
import { constants } from '../config/constants';
import { getCurrentLevelByInvestor } from './investor';
import axios from 'axios';
import { GamesBetDto, GamesCancelDto, GamesInfoDto, GamesWinDto } from '../types/dto/GamesDto';
import { verifyAccessToken } from './entry/jwt';
import { updateTokensStorage } from './tokenStorage';
import { TokensStorageHistoryTypes } from '../types/interfaces';

const { ONLYPLAY_SECRET_KEY, ONLYPLAY_PROJECT_ID, ONLYPLAY_API_URL, ONLYPLAY_APP_SECRET, APP_HOST, S3_BUCKET } =
  getConfig();

export const getIframeResponse = async (investorId: number, language?: string) => {
  const investor = await investorModel.getInvestorProfileInfo(investorId);
  const currentLevel = await getCurrentLevelByInvestor(investor);

  const token = sign({ investorId: investor.id }, ONLYPLAY_APP_SECRET, { expiresIn: constants.jwt.onlyplayExpiresIn });

  const body = {
    game_bundle: 'fighter',
    partner_id: ONLYPLAY_PROJECT_ID,
    user_id: String(investor.id),
    balance: investor.tokensStorage.amount * 100,
    currency: 'AQ',
    decimals: 2,
    lang: language || 'en',
    nickname: investor.username,
    avatar: `http://${S3_BUCKET}.s3.amazonaws.com/${currentLevel.avatar}`,
    token,
    callback_url: `${APP_HOST}api/games`,
  };

  const signature = getSignature(body);

  try {
    const result = await axios.post(ONLYPLAY_API_URL, { ...body, sign: signature });

    return result.data;
  } catch (error) {
    return null;
  }
};

export const getGameInvestorInfo = async (
  infoDto: GamesInfoDto,
): Promise<{
  success: boolean;
  balance: number;
}> => {
  const investor = await getInvestorProfileFromToken(infoDto.token);

  return {
    success: true,
    balance: investor.tokensStorage.amount * 100,
  };
};

export const postGameBet = async (
  betDto: GamesBetDto,
): Promise<{
  success: boolean;
  balance: number;
}> => {
  const investor = await getInvestorProfileFromToken(betDto.token);

  const tokenStorage = await updateTokensStorage(investor.id, investor.tokensStorage.amount - betDto.amount / 100);

  await tokensStorageHistoryModel.updateTokensHistory({
    tokenAmount: betDto.amount / -100,
    tokenStorageId: tokenStorage.id,
    type: TokensStorageHistoryTypes.gameBet,
    transactionId: betDto.tx_id,
  });

  return {
    success: true,
    balance: tokenStorage.amount * 100,
  };
};

export const postGameWin = async (
  winDto: GamesWinDto,
): Promise<{
  success: boolean;
  balance: number;
}> => {
  const investor = await getInvestorProfileFromToken(winDto.token);

  const betTransaction = await tokensStorageHistoryModel.getByTransactionIdAndType(
    winDto.ref_tx_id,
    TokensStorageHistoryTypes.gameBet,
  );

  const tokenStorage = await updateTokensStorage(
    investor.id,
    investor.tokensStorage.amount + betTransaction.amount + winDto.amount / 100,
  );

  await tokensStorageHistoryModel.updateTokensHistory({
    tokenAmount: betTransaction.amount + winDto.amount / 100,
    tokenStorageId: tokenStorage.id,
    type: TokensStorageHistoryTypes.gameWin,
    transactionId: winDto.tx_id,
  });

  return {
    success: true,
    balance: tokenStorage.amount * 100,
  };
};

export const postGameCancel = async (
  cancelDto: GamesCancelDto,
): Promise<{
  success: boolean;
  balance: number;
  message?: string;
}> => {
  const investor = await getInvestorProfileFromToken(cancelDto.token);

  const transactionToCancel = await tokensStorageHistoryModel.getByTransactionIdAndType(cancelDto.ref_tx_id);

  if (!transactionToCancel)
    return {
      success: true,
      balance: investor.tokensStorage.amount,
      message: 'bet not found',
    };

  const tokenStorage = await updateTokensStorage(
    investor.id,
    investor.tokensStorage.amount - transactionToCancel.amount,
  );

  await tokensStorageHistoryModel.updateTokensHistory({
    tokenAmount: -transactionToCancel.amount,
    tokenStorageId: tokenStorage.id,
    type: TokensStorageHistoryTypes.gameCancel,
    transactionId: cancelDto.tx_id,
  });

  return {
    success: true,
    balance: tokenStorage.amount * 100,
  };
};

const getValidValue = (value: any) => {
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string' || typeof value === 'number') return value;
  return JSON.stringify(value);
};

const getSignature = (object: Record<string, any>) => {
  const keys = Object.keys(object).sort((a, b) => a.localeCompare(b));

  const stringToSign =
    keys.reduce((acc, key) => {
      acc += key + getValidValue(object[key]);
      return acc;
    }, '') + ONLYPLAY_SECRET_KEY;

  console.log(stringToSign);

  return createHash('sha1').update(stringToSign).digest('hex');
};

const getInvestorProfileFromToken = async (token: string) => {
  const { investorId } = verifyAccessToken(token, ONLYPLAY_APP_SECRET);
  if (!investorId) throw new Error('wrong token');
  const investor = await investorModel.getInvestorProfileInfo(investorId);
  if (!investor) throw new Error('wrong token');
  return investor;
};
