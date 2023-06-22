import crypto from 'crypto';

import {
  LoyaltyTask,
  QuestCompletedOnChainTasks,
  QuestCompletedTasks,
  QuestCompletedTwitterUnlimitedTasks,
  QuestProgress,
  Suggestion,
  TaskProgress,
} from '../../../../db/entity';
import { encryptRefLink } from '../../crypto';
import { getConfig } from '../../../config';
import {
  AdditionalProgram,
  LoyaltyTaskBody,
  SuggestionStatus,
  LoyaltyTaskType,
} from '../../../types/interfaces/loyalty';
import {
  MentionTwitterLoyaltyTaskBody,
  MultipleSuggestionLoyaltyTaskBody,
  NFTTaskBody,
  PartnerLoyaltyTaskBody,
  ReTweetQuoteTwitterLoyaltyTaskBody,
  TokenTaskBody,
  DailyTaskBody,
  DailyTask,
} from '../../../types/interfaces/loyalty/tasks';
import { NFTTypes } from '../../../types/interfaces/common/blockchain.types';
import { getCompletedTaskFromQuestProgress } from '../loyaltyProjectProgress';
import { DailyStatus, DailyTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/dailyTask.types';
import {
  OpenQuizProgressBody,
  OpenQuizTypesStatus,
} from '../../../types/interfaces/loyalty/taskProgress/taskProgress.types';
import { ImageUploadTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/imageUploadTask.types';

const config = getConfig();

export const loyaltyTaskBodyMapper = async (
  loyaltyTask: LoyaltyTask,
  investorId: number | undefined,
  questProgressByInvestor: QuestProgress | undefined,
  taskProgress?: TaskProgress | undefined,
) => {
  const completedTask = getCompletedTaskFromQuestProgress(loyaltyTask, questProgressByInvestor);

  switch (loyaltyTask.type) {
    case LoyaltyTaskType.Fulfilled:
      return fulfilledTaskBody(loyaltyTask.body, taskProgress as TaskProgress);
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
    case LoyaltyTaskType.Token:
      return baseTokenTaskBody(loyaltyTask, completedTask as QuestCompletedOnChainTasks);
    case LoyaltyTaskType.NFT:
      return baseTokenTaskBody(
        loyaltyTask,
        completedTask as QuestCompletedOnChainTasks,
        (loyaltyTask.body as NFTTaskBody).standard,
      );
    case LoyaltyTaskType.BlockchainUser:
    case LoyaltyTaskType.ValueHolder:
    case LoyaltyTaskType.NativeHolder:
      return onChainTaskBody(loyaltyTask, completedTask as QuestCompletedOnChainTasks);
    case LoyaltyTaskType.Daily:
      return dailyTaskBody(loyaltyTask, taskProgress as TaskProgress);
    case LoyaltyTaskType.ImageUpload:
      return imageUploadTaskBody(loyaltyTask.body, taskProgress as TaskProgress);
    default:
      return defaultTaskBody(loyaltyTask.body, completedTask as QuestCompletedTasks);
  }
};

const fulfilledTaskBody = (body: LoyaltyTaskBody, taskProgress: TaskProgress) => {
  if (taskProgress && taskProgress.json) {
    const answer = (taskProgress.json as OpenQuizProgressBody[]).find(
      (aAnswer) => aAnswer.status === OpenQuizTypesStatus.COMPLETED,
    );

    if (answer)
      return {
        answer: answer.answer,
        completedAt: answer.completedAt,
        description: body.description,
      };

    if ((taskProgress.json as OpenQuizProgressBody[]).length)
      return {
        description: body.description,
        answer: taskProgress.json[0].answer,
      };
  }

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
      taskCompletedTweetId: completedTask.tweetId,
      additionalProgram: getAdditionalProgramBodyResponse(loyaltyTaskBody.additionalProgram, completedTask),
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
      taskCompletedTweetId: completedTask.tweetId,
      additionalProgram: getAdditionalProgramBodyResponse(loyaltyTaskBody.additionalProgram, completedTask),
    };
  return {
    tweetId: loyaltyTaskBody.tweetId,
    description: loyaltyTask.body.description,
    additionalProgram: !!loyaltyTaskBody.additionalProgram,
  };
};

const getAdditionalProgramBodyResponse = (
  taskAdditionalProgram: AdditionalProgram | null,
  completedTask: QuestCompletedTwitterUnlimitedTasks | undefined,
) => {
  if (!taskAdditionalProgram || !completedTask) return false;

  return {
    additionalProgramEndAt: completedTask.unlimitedEndAt,
    likes: completedTask.unlimitedLikesCount,
    reTweets: completedTask.unlimitedReTweetsCount,
    totalEarned: completedTask.unlimitedEarnedPoints,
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

const baseTokenTaskBody = (
  loyaltyTask: LoyaltyTask,
  completedTask: QuestCompletedOnChainTasks | undefined,
  standard?: NFTTypes | undefined,
) => {
  const loyaltyTaskBody = loyaltyTask.body as TokenTaskBody | NFTTaskBody;
  const body: TokenTaskBody & { standard?: NFTTypes } = { ...loyaltyTaskBody };

  if (standard) body.standard = standard;

  if (!completedTask) return body;

  return {
    ...body,
    wallet: completedTask.wallet,
    amount: completedTask.amount,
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

const onChainTaskBody = (loyaltyTask: LoyaltyTask, completedTask: QuestCompletedOnChainTasks | undefined) => {
  const loyaltyTaskBody = loyaltyTask.body as TokenTaskBody | NFTTaskBody;
  const body = { ...loyaltyTaskBody };

  if (!completedTask) return body;

  return {
    ...body,
    wallet: completedTask.wallet,
    amount: completedTask.amount,
  };
};

const dailyTaskBody = (loyaltyTask: LoyaltyTask, taskProgress: TaskProgress) => {
  const loyaltyTaskBody = loyaltyTask.body as DailyTaskBody;
  const body = { ...loyaltyTaskBody };

  body.subTasks = body.subTasks.reduce((acc, subTask, currentIndex) => {
    // If Daily Tasks not started, we need send only first task
    if (currentIndex === 0 && new Date(subTask.startAt).getTime() > new Date().getTime()) {
      acc.push({
        ...subTask,
        status: getStatusOfSubTask(subTask),
      });
      return acc;
    }
    // If Daily Tasks ended, we need send only last task
    if (
      currentIndex === body.subTasks.length - 1 &&
      new Date(subTask.endAt).getTime() <= new Date().getTime() &&
      !acc.length
    ) {
      acc.push({
        ...subTask,
        status: getStatusOfSubTask(subTask),
      });
      return acc;
    }

    if (new Date(subTask.endAt).getTime() >= new Date().getTime() && !acc.length) {
      acc.push({
        ...subTask,
        status: getStatusOfSubTask(subTask),
      });
    }
    return acc;
  }, [] as any[]);
  body.total = loyaltyTaskBody.subTasks.length;

  if (taskProgress && loyaltyTask.id === taskProgress.loyaltyTaskId) {
    body.subTasks = body.subTasks.map((subTask) => {
      const completedSubTask =
        taskProgress.json &&
        (taskProgress.json as DailyTaskProgressBody[]).find((completed) => subTask.id === completed.id);
      if (!completedSubTask)
        return {
          ...subTask,
          status: getStatusOfSubTask(subTask),
        };
      return {
        ...subTask,
        answer: completedSubTask.answer,
        email: completedSubTask.email,
        status: completedSubTask.status,
      };
    });
  }
  return body;
};

export const imageUploadTaskBody = (body: LoyaltyTaskBody, taskProgress: TaskProgress) => {
  if (taskProgress && taskProgress.json) {
    const answer = (taskProgress.json as ImageUploadTaskProgressBody).imgSrc;
    if (answer)
      return {
        imgSrc: answer,
        completedAt: taskProgress.completedAt,
        description: body.description,
      };
  }

  return {
    description: body.description,
  };
};

export const getStatusOfSubTask = (subTask: DailyTask) =>
  new Date().getTime() < new Date(subTask.endAt).getTime() ? DailyStatus.Active : DailyStatus.Expired;
