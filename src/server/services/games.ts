import { createHash } from 'crypto';
import { investorModel, tokensStorageHistoryModel } from '../../db/models';
import { getConfig } from '../config';
import { getCurrentLevelByInvestor } from './investor';
import axios, { AxiosResponse } from 'axios';
import { GamesBetDto, GamesCancelDto, GamesInfoDto, GamesWinDto } from '../types/dto/GamesDto';
import { updateTokensStorage } from './tokenStorage';
import { TokensStorageHistoryTypes } from '../types/interfaces';
import { v4 as uuidv4 } from 'uuid';
import { hideWallet } from '../helpers';

const { ONLYPLAY_SECRET_KEY, ONLYPLAY_PROJECT_ID, ONLYPLAY_API_URL, APP_HOST, S3_BUCKET } = getConfig();

export const getIframeResponse = async (investorId: number, language?: string) => {
  const investor = await investorModel.getInvestorProfileInfo(investorId);
  const currentLevel = await getCurrentLevelByInvestor(investor);

  const token = uuidv4();

  const body = {
    game_bundle: 'fighter',
    partner_id: ONLYPLAY_PROJECT_ID,
    user_id: String(investor.id),
    balance: investor.tokensStorage.amount * 100,
    currency: 'AQ',
    decimals: 2,
    lang: language || 'en',
    nickname: investor.username || (investor.walletUser?.address ? hideWallet(investor.walletUser.address) : ''),
    avatar: `http://${S3_BUCKET}.s3.amazonaws.com/${currentLevel.avatar}`,
    token,
    callback_url: `${APP_HOST}api/games`,
  };

  const signature = getSignature(body);

  try {
    const result: AxiosResponse<{
      success: boolean;
      url: string;
      session_id: number;
    }> = await axios.post(ONLYPLAY_API_URL, { ...body, sign: signature });

    await investorModel.addSession(
      {
        sessionId: result.data.session_id,
        nickname: investor.username || (investor.walletUser?.address ? hideWallet(investor.walletUser.address) : ''),
        avatar: `http://${S3_BUCKET}.s3.amazonaws.com/${currentLevel.avatar}`,
        lang: language || 'en',
        creationTime: new Date().getTime(),
      },
      investorId,
    );

    return result.data;
  } catch (error) {
    return null;
  }
};

export const getGameInvestorInfo = async (
  infoDto: GamesInfoDto,
): Promise<
  | {
      success: boolean;
      balance: number;
    }
  | {
      success: boolean;
      code: number;
      message: string;
    }
> => {
  try {
    const { investor, session } = await getInvestorProfileAndSessionFromSessionId({
      sessionId: infoDto.session_id,
      investorId: Number(infoDto.user_id),
    });

    const signBody = {
      game_bundle: 'fighter',
      partner_id: ONLYPLAY_PROJECT_ID,
      user_id: String(investor.id),
      balance: investor.tokensStorage.amount * 100,
      currency: 'AQ',
      decimals: 2,
      lang: session.lang,
      nickname: session.nickname,
      avatar: session.avatar,
      token: infoDto.token,
      callback_url: `${APP_HOST}api/games`,
    };

    const signature = getSignature(signBody);

    if (signature !== infoDto.sign) throw new Error('session is expired');

    return {
      success: true,
      balance: investor.tokensStorage.amount * 100,
    };
  } catch (error) {
    return {
      success: false,
      code: 2401,
      message: 'Session not found or expired.',
    };
  }
};

export const postGameBet = async (
  betDto: GamesBetDto,
): Promise<
  | {
      success: boolean;
      balance: number;
    }
  | {
      success: boolean;
      code: number;
      message: string;
    }
> => {
  try {
    const { investor, session } = await getInvestorProfileAndSessionFromSessionId({
      sessionId: betDto.session_id,
      investorId: Number(betDto.user_id),
    });

    const signBody = {
      game_bundle: 'fighter',
      partner_id: ONLYPLAY_PROJECT_ID,
      user_id: String(investor.id),
      balance: investor.tokensStorage.amount * 100,
      currency: 'AQ',
      decimals: 2,
      lang: session.lang,
      nickname: session.nickname,
      avatar: session.avatar,
      token: betDto.token,
      callback_url: `${APP_HOST}api/games`,
    };

    const signature = getSignature(signBody);

    if (signature !== betDto.sign) throw new Error('session is expired');

    if (investor.tokensStorage.amount - betDto.amount / 100 < 0)
      return {
        success: false,
        code: 5001,
        message: 'Insufficient funds',
      };

    const tokenStorage = await updateTokensStorage(investor.id, -(betDto.amount / 100));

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
  } catch (error) {
    return {
      success: false,
      code: 2401,
      message: 'Session not found or expired.',
    };
  }
};

export const postGameWin = async (
  winDto: GamesWinDto,
): Promise<
  | {
      success: boolean;
      balance: number;
    }
  | {
      success: boolean;
      code: number;
      message: string;
    }
> => {
  try {
    const { investor, session } = await getInvestorProfileAndSessionFromSessionId({
      sessionId: winDto.session_id,
      investorId: Number(winDto.user_id),
    });

    const signBody = {
      game_bundle: 'fighter',
      partner_id: ONLYPLAY_PROJECT_ID,
      user_id: String(investor.id),
      balance: investor.tokensStorage.amount * 100,
      currency: 'AQ',
      decimals: 2,
      lang: session.lang,
      nickname: session.nickname,
      avatar: session.avatar,
      token: winDto.token,
      callback_url: `${APP_HOST}api/games`,
    };

    const signature = getSignature(signBody);

    if (signature !== winDto.sign) throw new Error('session is expired');

    const betTransaction = await tokensStorageHistoryModel.getByTransactionIdAndType(
      winDto.ref_tx_id,
      TokensStorageHistoryTypes.gameBet,
    );

    if (!betTransaction)
      return {
        success: false,
        code: 4005,
        message: 'Referent transaction not found',
      };

    const tokenStorage = await updateTokensStorage(investor.id, winDto.amount / 100);

    await tokensStorageHistoryModel.updateTokensHistory({
      tokenAmount: winDto.amount / 100,
      tokenStorageId: tokenStorage.id,
      type: TokensStorageHistoryTypes.gameWin,
      transactionId: winDto.tx_id,
    });

    return {
      success: true,
      balance: tokenStorage.amount * 100,
    };
  } catch (error) {
    return {
      success: false,
      code: 2401,
      message: 'Session not found or expired.',
    };
  }
};

export const postGameCancel = async (
  cancelDto: GamesCancelDto,
): Promise<
  | {
      success: boolean;
      balance: number;
    }
  | {
      success: boolean;
      code: number;
      message: string;
    }
> => {
  try {
    const { investor, session } = await getInvestorProfileAndSessionFromSessionId({
      sessionId: cancelDto.session_id,
      investorId: Number(cancelDto.user_id),
    });

    const signBody = {
      game_bundle: 'fighter',
      partner_id: ONLYPLAY_PROJECT_ID,
      user_id: String(investor.id),
      balance: investor.tokensStorage.amount * 100,
      currency: 'AQ',
      decimals: 2,
      lang: session.lang,
      nickname: session.nickname,
      avatar: session.avatar,
      token: cancelDto.token,
      callback_url: `${APP_HOST}api/games`,
    };

    const signature = getSignature(signBody);

    if (signature !== cancelDto.sign) throw new Error('session is expired');

    const transactionToCancel = await tokensStorageHistoryModel.getByTransactionIdAndType(cancelDto.ref_tx_id);

    if (!transactionToCancel)
      return {
        success: false,
        code: 4005,
        message: 'Referent transaction not found',
      };

    const tokenStorage = await updateTokensStorage(investor.id, -transactionToCancel.amount);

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
  } catch (error) {
    return {
      success: false,
      code: 2401,
      message: 'Session not found or expired.',
    };
  }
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

const getInvestorProfileAndSessionFromSessionId = async ({
  sessionId,
  investorId,
}: {
  sessionId: number;
  investorId: number;
}) => {
  const investorBySession = await investorModel.getByInvestorIdAndSessionId(sessionId, investorId);
  if (!investorBySession) throw new Error('session is expired');
  const investor = await investorModel.getInvestorProfileInfo(investorBySession.id);

  const session = investor.gamesSessions.find((item) => item.sessionId === sessionId);
  if (!session) throw new Error('session is expired');

  return { investor, session };
};
