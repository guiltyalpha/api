import { getRepository } from 'typeorm';

import {
  MultipleSuggestionLoyaltyTaskBody,
  PartnerLoyaltyTaskBody,
} from './../../../../shared/interfaces/loyalty/tasks';
import { LoyaltyTask, Suggestion } from '../../../../db/entity';
import { decryptData } from '../../../../shared/crypto';
import {
  CompletedLoyaltyTask,
  LoyaltyTaskBody,
  LoyaltyTaskType,
  SuggestionStatus,
} from '../../../../shared/interfaces/loyalty';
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
      return suggestionTaskBody(loyaltyTask.body, completedTaskData, investorId);
    case LoyaltyTaskType.MultipleSuggestion:
      return multipleSuggestionTaskBody(loyaltyTask, completedTaskData, investorId);
    case LoyaltyTaskType.Email:
      return emailTaskBody(loyaltyTask.body, completedTaskData, investorId);
    case LoyaltyTaskType.ReferralLink:
      return referralLinkTaskBody(loyaltyTask, investorId, completedTaskData);
    case LoyaltyTaskType.MentionTwitter:
      return mentionTwitterTaskBody(loyaltyTask, completedTaskData);
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return reTweetQuoteTwitterTaskBody(loyaltyTask, completedTaskData);
    case LoyaltyTaskType.Partner:
      return partnerTaskBody(loyaltyTask, completedTaskData);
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

const suggestionTaskBody = async (
  body: LoyaltyTaskBody,
  completedTaskData?: CompletedLoyaltyTask,
  investorId?: number,
) => {
  if (!completedTaskData) {
    return {
      description: body.description,
    };
  }

  // for old cases
  if (completedTaskData.body.suggestion) {
    return {
      description: body.description,
      suggestionDescription: completedTaskData.body.suggestion?.description,
      email: decryptData(completedTaskData.body.suggestion?.email),
      completedAt: completedTaskData.completedAt,
    };
  }

  const suggestion = await getRepository(Suggestion).findOne({
    where: {
      loyaltyTaskId: completedTaskData.loyaltyTaskId,
      investorId,
    },
  });

  if (!suggestion) {
    return {
      description: body.description,
    };
  }

  return {
    description: body.description,
    email: suggestion.email,
    suggestionDescription: suggestion.description,
    completedAt: completedTaskData.completedAt,
  };
};

const multipleSuggestionTaskBody = async (
  loyaltyTask: LoyaltyTask,
  completedTaskData?: CompletedLoyaltyTask,
  investorId?: number,
) => {
  const loyaltyTaskBody = loyaltyTask.body as MultipleSuggestionLoyaltyTaskBody;
  if (!completedTaskData)
    return {
      attempts: loyaltyTaskBody.attempts,
      description: loyaltyTaskBody.description,
    };

  const suggestions = await getRepository(Suggestion).find({
    where: {
      loyaltyTaskId: completedTaskData.loyaltyTaskId,
      investorId,
    },
  });

  const confirmedList = suggestions.filter((aSuggestion) => aSuggestion.status === SuggestionStatus.Confirmed);

  return {
    attempts: loyaltyTaskBody.attempts,
    totalEarned: loyaltyTask.points + confirmedList.length * loyaltyTaskBody.pointsPerConfirmed,
    description: loyaltyTaskBody.description,
    suggestions: suggestions.map((aSuggestion) => {
      return {
        status: aSuggestion.status,
        email: aSuggestion.email,
        description: aSuggestion.description,
      };
    }),
  };
};

const emailTaskBody = async (body: LoyaltyTaskBody, completedTaskData?: CompletedLoyaltyTask, investorId?: number) => {
  if (!completedTaskData) {
    return {
      description: body.description,
    };
  }

  // for old cases
  if (completedTaskData.body.suggestion) {
    return {
      description: body.description,
      email: decryptData(completedTaskData.body.suggestion?.email),
      completedAt: completedTaskData.completedAt,
    };
  }

  const suggestion = await getRepository(Suggestion).findOne({
    where: {
      loyaltyTaskId: completedTaskData.loyaltyTaskId,
      investorId,
    },
  });

  if (!suggestion) {
    return {
      description: body.description,
    };
  }

  return {
    description: body.description,
    email: suggestion.email,
    completedAt: completedTaskData.completedAt,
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

const partnerTaskBody = (loyaltyTask: LoyaltyTask, completedTaskData?: CompletedLoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as PartnerLoyaltyTaskBody;
  if (completedTaskData)
    return {
      description: loyaltyTaskBody.description,
      completedAt: completedTaskData.completedAt,
    };
  return {
    description: loyaltyTaskBody.description,
    partnerProjectLink: loyaltyTaskBody.partnerTask.projectLink,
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
