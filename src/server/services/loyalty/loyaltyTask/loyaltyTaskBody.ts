import crypto from 'crypto';

import {
  LoyaltyTask,
  QuestCompletedFulfilledTasks,
  QuestCompletedTasks,
  QuestCompletedTwitterUnlimitedTasks,
  QuestProgress,
  Suggestion,
} from '../../../../db/entity';
import { encryptRefLink } from '../../crypto';
import {
  AdditionalProgram,
  LoyaltyTaskBody,
  LoyaltyTaskType,
  SuggestionStatus,
} from '../../../../shared/types/interfaces/loyalty';
import { getConfig } from '../../../config';
import {
  MentionTwitterLoyaltyTaskBody,
  MultipleSuggestionLoyaltyTaskBody,
  PartnerLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
} from '../../../../shared/types/interfaces/loyalty/tasks';
import { getCompletedTaskFromQuestProgress } from '../loyaltyProjectProgress';
import { TweetStatsTypeEnum } from '../../../../shared/types/interfaces';

const config = getConfig();

export const loyaltyTaskBodyMapper = async (
  loyaltyTask: LoyaltyTask,
  investorId: number | undefined,
  questProgressByInvestor: QuestProgress | undefined,
) => {
  const completedTask = getCompletedTaskFromQuestProgress(loyaltyTask, questProgressByInvestor);

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return fulfilledTaskBody(loyaltyTask.body, completedTask as QuestCompletedFulfilledTasks);
    case LoyaltyTaskType.Suggestion:
      return suggestionTaskBody(loyaltyTask.body, completedTask as Suggestion);
    case LoyaltyTaskType.MultipleSuggestion:
      return multipleSuggestionTaskBody(loyaltyTask, completedTask as Suggestion[]);
    case LoyaltyTaskType.Email:
      return emailTaskBody(loyaltyTask.body, completedTask as Suggestion);
    case LoyaltyTaskType.ReferralLink:
      return referralLinkTaskBody(loyaltyTask, investorId, completedTask as QuestCompletedTasks);
    case LoyaltyTaskType.MentionTwitter:
      return mentionTwitterTaskBody(loyaltyTask, completedTask as QuestCompletedTwitterUnlimitedTasks);
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return reTweetQuoteTwitterTaskBody(loyaltyTask, completedTask as QuestCompletedTwitterUnlimitedTasks);
    case LoyaltyTaskType.Partner:
      return partnerTaskBody(loyaltyTask, completedTask as QuestCompletedTasks);
    default:
      return defaultTaskBody(loyaltyTask.body, completedTask as QuestCompletedTasks);
  }
};

const fulfilledTaskBody = (body: LoyaltyTaskBody, completedTask: QuestCompletedFulfilledTasks | undefined) => {
  if (completedTask)
    return {
      description: body.description,
      answer: completedTask.answer,
      completedAt: completedTask.completedAt,
    };

  return {
    description: body.description,
  };
};

const suggestionTaskBody = async (body: LoyaltyTaskBody, completedTask: Suggestion | undefined) => {
  if (!completedTask) {
    return {
      description: body.description,
    };
  }

  return {
    description: body.description,
    email: completedTask.email,
    suggestionDescription: completedTask.description,
    completedAt: completedTask.createdAt,
  };
};

const multipleSuggestionTaskBody = async (loyaltyTask: LoyaltyTask, suggestions: Suggestion[] | undefined) => {
  const loyaltyTaskBody = loyaltyTask.body as MultipleSuggestionLoyaltyTaskBody;
  if (!suggestions)
    return {
      attempts: loyaltyTaskBody.attempts,
      description: loyaltyTaskBody.description,
    };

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

const emailTaskBody = async (body: LoyaltyTaskBody, completedTask: Suggestion | undefined) => {
  if (!completedTask) {
    return {
      description: body.description,
    };
  }

  return {
    description: body.description,
    email: completedTask.email,
    completedAt: completedTask.createdAt,
  };
};

const referralLinkTaskBody = (
  loyaltyTask: LoyaltyTask,
  investorId: number | undefined,
  completedTask: QuestCompletedTasks | undefined,
) => {
  if (completedTask)
    return {
      description: loyaltyTask.body.description,
      completedAt: completedTask.completedAt,
    };

  return {
    description: loyaltyTask.body.description,
    redirectLink:
      `${config.APP_HOST}reflink/` +
      encryptRefLink(`${loyaltyTask.id}:${investorId}:${parseInt(crypto.randomBytes(4).toString('hex'), 16)}`),
  };
};

const mentionTwitterTaskBody = (
  loyaltyTask: LoyaltyTask,
  completedTask: QuestCompletedTwitterUnlimitedTasks | undefined,
) => {
  const loyaltyTaskBody = loyaltyTask.body as MentionTwitterLoyaltyTaskBody;
  if (completedTask)
    return {
      description: loyaltyTaskBody.description,
      completedAt: completedTask.completedAt,
      mentionUserName: loyaltyTaskBody.mentionUserName,
      additionalProgram: getAdditionalProgramBodyResponse(
        loyaltyTask.points,
        loyaltyTaskBody.additionalProgram,
        completedTask,
      ),
    };
  return {
    description: loyaltyTaskBody.description,
    additionalProgram: !!loyaltyTaskBody.additionalProgram,
    mentionUserName: loyaltyTaskBody.mentionUserName,
  };
};
const reTweetQuoteTwitterTaskBody = (
  loyaltyTask: LoyaltyTask,
  completedTask: QuestCompletedTwitterUnlimitedTasks | undefined,
) => {
  const loyaltyTaskBody = loyaltyTask.body as ReTweetQuoteTwitterLoyaltyTaskBody;
  if (completedTask)
    return {
      tweetId: loyaltyTaskBody.tweetId,
      description: loyaltyTask.body.description,
      completedAt: completedTask.completedAt,
      additionalProgram: getAdditionalProgramBodyResponse(
        loyaltyTask.points,
        loyaltyTaskBody.additionalProgram,
        completedTask,
      ),
    };
  return {
    tweetId: loyaltyTaskBody.tweetId,
    description: loyaltyTask.body.description,
    additionalProgram: !!loyaltyTaskBody.additionalProgram,
  };
};

const getAdditionalProgramBodyResponse = (
  taskPoints: number,
  taskAdditionalProgram: AdditionalProgram | null,
  completedTask: QuestCompletedTwitterUnlimitedTasks | undefined,
) => {
  if (!taskAdditionalProgram || !completedTask) return false;

  const likeStats =
    completedTask.checkedTwitterUsersStatsHistory?.filter((stat) => stat.type === TweetStatsTypeEnum.Likes) || [];

  const likeEarned = likeStats.reduce((val, stat) => {
    return val + stat.points;
  }, 0);

  const reTweetStats =
    completedTask.checkedTwitterUsersStatsHistory?.filter((stat) => stat.type === TweetStatsTypeEnum.ReTweets) || [];
  const reTweetEarned = reTweetStats.reduce((val, stat) => {
    return val + stat.points;
  }, 0);

  return {
    additionalProgramEndAt: completedTask.unlimitedEndAt,
    likes: likeStats.length,
    reTweets: reTweetStats.length,
    totalEarned: Math.round(taskPoints + likeEarned + reTweetEarned),
    individualDuration: !!taskAdditionalProgram.individualDuration,
  };
};

const partnerTaskBody = (loyaltyTask: LoyaltyTask, completedTask: QuestCompletedTasks | undefined) => {
  const loyaltyTaskBody = loyaltyTask.body as PartnerLoyaltyTaskBody;
  if (completedTask)
    return {
      description: loyaltyTaskBody.description,
      completedAt: completedTask.completedAt,
    };
  return {
    description: loyaltyTaskBody.description,
    partnerProjectLink: loyaltyTaskBody.partnerTask.projectLink,
  };
};

const defaultTaskBody = (body, completedTask: QuestCompletedTasks | undefined) => {
  if (completedTask)
    return {
      ...body,
      completedAt: completedTask.completedAt,
    };
  return body;
};
