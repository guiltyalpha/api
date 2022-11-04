import { getRepository } from 'typeorm';

import { MultipleSuggestionLoyaltyTaskBody } from './../../../../shared/interfaces/loyalty/tasks';
import { LoyaltyTask, Suggestion } from '../../../../db/entity';
import { decryptData } from '../../../../shared/crypto';
import { CompletedLoyaltyTask, LoyaltyTaskBody, LoyaltyTaskType } from '../../../../shared/interfaces/loyalty';
import { encryptRefLink } from '../../crypto';
import { getConfig } from '../../../config';
import {
  MentionTwitterLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
} from '../../../../shared/interfaces/loyalty/tasks';
import { calculateTaskAdditionalPoints } from '../additionalProgram/updateProgress';

const config = getConfig();

export const loyaltyTaskBodyMapper = async (
  loyaltyTask: LoyaltyTask,
  completedTaskData: CompletedLoyaltyTask | undefined,
  investorId?: number,
) => {
  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return fulfilledTaskBody(loyaltyTask.body, completedTaskData);
    case LoyaltyTaskType.Suggestion:
      return suggestionTaskBody(loyaltyTask.body, completedTaskData);
    case LoyaltyTaskType.MultipleSuggestion:
      return multipleSuggestionTaskBody(loyaltyTask, completedTaskData);
    case LoyaltyTaskType.Email:
      return emailTaskBody(loyaltyTask.body, completedTaskData);
    case LoyaltyTaskType.ReferralLink:
      return referralLinkTaskBody(loyaltyTask, investorId, completedTaskData);
    case LoyaltyTaskType.MentionTwitter:
      return mentionTwitterTaskBody(loyaltyTask, completedTaskData);
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return reTweetQuoteTwitterTaskBody(loyaltyTask, completedTaskData);
    default:
      return defaultTaskBody(loyaltyTask.body, completedTaskData);
  }
};

const fulfilledTaskBody = (body: LoyaltyTaskBody, completedTaskData?: CompletedLoyaltyTask) => {
  if (completedTaskData)
    return {
      description: body.description,
      answer: completedTaskData.body.answer,
      completedAt: completedTaskData.completedAt,
    };

  return {
    description: body.description,
  };
};

const suggestionTaskBody = (body: LoyaltyTaskBody, completedTaskData?: CompletedLoyaltyTask) => {
  if (completedTaskData)
    return {
      description: body.description,
      suggestionDescription: completedTaskData.body.suggestion?.description,
      email: decryptData(completedTaskData.body.suggestion?.email),
      completedAt: completedTaskData.completedAt,
    };

  return {
    description: body.description,
  };
};

const multipleSuggestionTaskBody = async (loyaltyTask: LoyaltyTask, completedTaskData?: CompletedLoyaltyTask) => {
  if (!completedTaskData)
    return {
      description: loyaltyTask.body.description,
    };
  const loyaltyTaskBody = loyaltyTask.body as MultipleSuggestionLoyaltyTaskBody;
  const multipleSuggestion = completedTaskData.body.multipleSuggestion;

  const ids = [
    ...(multipleSuggestion?.onReview || []),
    ...(multipleSuggestion?.confirmed || []),
    ...(multipleSuggestion?.rejected || []),
  ];

  const suggestions = await getRepository(Suggestion).findByIds(ids);

  const getStatus = (suggestionId: number) => {
    if (multipleSuggestion?.confirmed.includes(suggestionId)) return 'confirmed';
    if (multipleSuggestion?.rejected.includes(suggestionId)) return 'rejected';
    return 'onReview';
  };

  return {
    totalEarned: loyaltyTask.points + (multipleSuggestion?.confirmed.length || 0 * loyaltyTaskBody.pointsPerConfirmed),
    description: loyaltyTaskBody.description,
    suggestions: suggestions.map((aSuggestion) => {
      return {
        status: getStatus(aSuggestion.id),
        email: aSuggestion.email,
        description: aSuggestion.description,
      };
    }),
  };
};

const emailTaskBody = (body: LoyaltyTaskBody, completedTaskData?: CompletedLoyaltyTask) => {
  if (completedTaskData)
    return {
      description: body.description,
      email: decryptData(completedTaskData.body.email),
      completedAt: completedTaskData.completedAt,
    };

  return {
    description: body.description,
  };
};

const referralLinkTaskBody = (
  loyaltyTask: LoyaltyTask,
  investorId?: number,
  completedTaskData?: CompletedLoyaltyTask,
) => {
  if (completedTaskData)
    return {
      description: loyaltyTask.body.description,
      completedAt: completedTaskData.completedAt,
      redirectLink: completedTaskData.body?.redirectLink,
    };

  return {
    description: loyaltyTask.body.description,
    redirectLink:
      `${config.APP_HOST}reflink/` +
      encryptRefLink(`${loyaltyTask.id}:${investorId}:${Math.floor(Math.random() * 1000)}`),
  };
};

const mentionTwitterTaskBody = (loyaltyTask: LoyaltyTask, completedTaskData?: CompletedLoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;
  if (completedTaskData)
    return {
      description: loyaltyTaskBody.description,
      completedAt: completedTaskData.completedAt,
      mentionUserName: loyaltyTaskBody.mentionUserName,
      additionalProgram: !!loyaltyTaskBody.additionalProgram
        ? {
            ...completedTaskData.body.additionalProgram,
            totalEarned: calculateTaskAdditionalPoints(
              loyaltyTask.points,
              loyaltyTaskBody.additionalProgram,
              completedTaskData.body.additionalProgram,
            ),
            individualDuration: !!loyaltyTaskBody.additionalProgram.individualDuration,
          }
        : false,
    };
  return {
    description: loyaltyTaskBody.description,
    additionalProgram: !!loyaltyTaskBody.additionalProgram,
    mentionUserName: loyaltyTaskBody.mentionUserName,
  };
};
const reTweetQuoteTwitterTaskBody = (loyaltyTask: LoyaltyTask, completedTaskData?: CompletedLoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody;
  if (completedTaskData)
    return {
      tweetId: loyaltyTaskBody.tweetId,
      description: loyaltyTask.body.description,
      completedAt: completedTaskData.completedAt,
      additionalProgram: !!loyaltyTaskBody.additionalProgram
        ? {
            ...completedTaskData.body.additionalProgram,
            totalEarned: calculateTaskAdditionalPoints(
              loyaltyTask.points,
              loyaltyTaskBody.additionalProgram,
              completedTaskData.body.additionalProgram,
            ),
            individualDuration: !!loyaltyTaskBody.additionalProgram.individualDuration,
          }
        : false,
    };
  return {
    tweetId: loyaltyTaskBody.tweetId,
    description: loyaltyTask.body.description,
    additionalProgram: !!loyaltyTaskBody.additionalProgram,
  };
};

const defaultTaskBody = (body, completedTaskData?: CompletedLoyaltyTask) => {
  if (completedTaskData)
    return {
      ...body,
      completedAt: completedTaskData.completedAt,
    };
  return body;
};
