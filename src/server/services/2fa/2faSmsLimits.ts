import { twoFactorCodeSendHistoryModel } from '../../../db/models/twoFactorCodeSendHistoryModel';
import { constants } from '../../config/constants';

export const isLimitUsed = async (investorId: number) => {
  const requestsToday = await twoFactorCodeSendHistoryModel.countByInvestorId(investorId);
  return requestsToday > constants.smsRequestsLimit;
};

export const isAvailableTimeToSend = async (investorId: number) => {
  const lastRequest = await twoFactorCodeSendHistoryModel.getLastRequest(investorId);

  if (!lastRequest) return true; // first time
  return new Date(new Date(lastRequest.createdAt).getTime() + 120_000) > new Date();
};
