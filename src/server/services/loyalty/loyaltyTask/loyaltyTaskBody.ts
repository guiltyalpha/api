import crypto from 'crypto';

import {
  QuestTask,
  QuestCompletedFulfilledTasks,
  QuestCompletedTasks,
  QuestCompletedTwitterUnlimitedTasks,
  QuestProgress,
  Suggestion,
} from '../../../../db/entity';
import { encryptRefLink } from '../../crypto';
import { AdditionalProgram, LoyaltyTaskType } from '../../../types/interfaces/loyalty';
import { getConfig } from '../../../config';
import { MentionTwitterLoyaltyTaskBody } from '../../../types/interfaces/loyalty/tasks';
import { getCompletedTaskFromQuestProgress } from '../loyaltyProjectProgress';
import { QuestTaskBody } from '../../../../db/entity/v2/QuestTaskBody';
import { QuoteRetweetTwitterTask } from '../../../../db/entity/v2/QuestTaskBody/TwitterTasks';

const config = getConfig();

export class QuestTaskBodyService {
  async loyaltyTaskBodyMapper(
    loyaltyTask: QuestTask,
    investorId: number | undefined,
    questProgressByInvestor: QuestProgress | undefined,
  ) {
    const completedTask = getCompletedTaskFromQuestProgress(loyaltyTask, questProgressByInvestor);

    switch (loyaltyTask.type) {
      case LoyaltyTaskType.OpenAnswerTask:
        return {
          ...this.fulfilledTaskBody(loyaltyTask.body, completedTask as QuestCompletedFulfilledTasks),
          description: loyaltyTask.description,
        };
      case LoyaltyTaskType.OpenQuiz:
        return {
          ...(await this.suggestionTaskBody(loyaltyTask.body, completedTask as Suggestion)),
          description: loyaltyTask.body,
        };
      case LoyaltyTaskType.Email:
        return {
          ...(await this.emailTaskBody(loyaltyTask.body, completedTask as Suggestion)),
          description: loyaltyTask.body,
        };
      case LoyaltyTaskType.ReferralLink:
        return {
          ...this.referralLinkTaskBody(loyaltyTask, investorId, completedTask as QuestCompletedTasks),
          description: loyaltyTask.body,
        };
      case LoyaltyTaskType.MentionTwitter:
        return {
          ...this.mentionTwitterTaskBody(loyaltyTask, completedTask as QuestCompletedTwitterUnlimitedTasks),
          description: loyaltyTask.body,
        };
      case LoyaltyTaskType.QuoteReTweetTwitter:
        return {
          ...this.reTweetQuoteTwitterTaskBody(loyaltyTask, completedTask as QuestCompletedTwitterUnlimitedTasks),
          description: loyaltyTask.body,
        };
      default:
        return this.defaultTaskBody(loyaltyTask.body, completedTask as QuestCompletedTasks);
    }
  }

  fulfilledTaskBody(body: QuestTaskBody, completedTask: QuestCompletedFulfilledTasks | undefined) {
    if (completedTask) {
      return {
        answer: completedTask.answer,
        completedAt: completedTask.completedAt,
      };
    }

    return {};
  }

  async suggestionTaskBody(body: QuestTaskBody, completedTask: Suggestion | undefined) {
    if (!completedTask) {
      return {};
    }

    return {
      email: completedTask.email,
      suggestionDescription: completedTask.description,
      completedAt: completedTask.createdAt,
    };
  }

  async emailTaskBody(body: QuestTaskBody, completedTask: Suggestion | undefined) {
    if (!completedTask) {
      return {};
    }

    return {
      email: completedTask.email,
      completedAt: completedTask.createdAt,
    };
  }

  referralLinkTaskBody(
    loyaltyTask: QuestTask,
    investorId: number | undefined,
    completedTask: QuestCompletedTasks | undefined,
  ) {
    if (completedTask) {
      return {
        completedAt: completedTask.completedAt,
      };
    }

    return {
      redirectLink:
        `${config.APP_HOST}reflink/` +
        encryptRefLink(`${loyaltyTask.id}:${investorId}:${parseInt(crypto.randomBytes(4).toString('hex'), 16)}`),
    };
  }

  mentionTwitterTaskBody(loyaltyTask: QuestTask, completedTask: QuestCompletedTwitterUnlimitedTasks | undefined) {
    const loyaltyTaskBody = loyaltyTask.body as unknown as MentionTwitterLoyaltyTaskBody;
    if (completedTask) {
      return {
        completedAt: completedTask.completedAt,
        mentionUserName: loyaltyTaskBody.mentionUserName,
        taskCompletedTweetId: completedTask.tweetId,
        additionalProgram: this.getAdditionalProgramBodyResponse(loyaltyTaskBody.additionalProgram, completedTask),
      };
    }

    return {
      additionalProgram: !!loyaltyTaskBody.additionalProgram,
      mentionUserName: loyaltyTaskBody.mentionUserName,
    };
  }

  reTweetQuoteTwitterTaskBody(loyaltyTask: QuestTask, completedTask: QuestCompletedTwitterUnlimitedTasks | undefined) {
    const loyaltyTaskBody = loyaltyTask.body as QuoteRetweetTwitterTask;
    if (completedTask) {
      return {
        tweetId: loyaltyTaskBody.tweetId,
        completedAt: completedTask.completedAt,
        taskCompletedTweetId: completedTask.tweetId,
        additionalProgram: this.getAdditionalProgramBodyResponse(loyaltyTaskBody.additionalProgram, completedTask),
      };
    }
    return {
      tweetId: loyaltyTaskBody.tweetId,
      additionalProgram: !!loyaltyTaskBody.additionalProgram,
    };
  }

  getAdditionalProgramBodyResponse(
    taskAdditionalProgram: AdditionalProgram | null,
    completedTask: QuestCompletedTwitterUnlimitedTasks | undefined,
  ) {
    if (!taskAdditionalProgram || !completedTask) {
      return false;
    }
    return {
      additionalProgramEndAt: completedTask.unlimitedEndAt,
      likes: completedTask.unlimitedLikesCount,
      reTweets: completedTask.unlimitedReTweetsCount,
      totalEarned: completedTask.unlimitedEarnedPoints,
      individualDuration: !!taskAdditionalProgram.individualDuration,
    };
  }

  defaultTaskBody(body: QuestTaskBody, completedTask: QuestCompletedTasks | undefined) {
    if (completedTask) {
      return {
        ...body,
        completedAt: completedTask.completedAt,
      };
    }

    return body;
  }
}

export const questTaskBodyService = new QuestTaskBodyService();
