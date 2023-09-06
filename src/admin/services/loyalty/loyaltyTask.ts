import { getRepository } from 'typeorm';

import { LoyaltyProject, LoyaltyTask, TaskProgress } from '../../../db/entity';
import { twitterApiService } from '../twitterApiService';
import { LoyaltyTaskBody, LoyaltyTaskType } from '../../../db/types/interfaces/loyalty';
import { WrongParameterError } from '../../errors';
import { CreateLoyaltyTaskDto, UpdateLoyaltyTaskDto } from '../../../db/types/interfaces/loyalty/LoyaltyTaskDto';
import { getLoyaltyProject } from './loyaltyProject';
import { taskProgressModel } from '../../../db/models';
import { Logger } from '../../helpers/dataDogLogger';
import { isJoinDiscordLoyaltyTask } from './checkTasks/checkJoinDiscordLoyaltyTask';
import { isJoinTelegramLoyaltyTask } from './checkTasks/checkJoinTelegramLoyaltyTask';

const dataDogLogger = new Logger();

const loyaltyTaskMapping = (loyaltyTask: LoyaltyTask, data: any) => {
  loyaltyTask.title = data.title || loyaltyTask.title;
  loyaltyTask.points = data.points || loyaltyTask.points || 0;
  loyaltyTask.startAt = data.startAt || loyaltyTask.startAt || null;
  loyaltyTask.endAt = data.endAt || loyaltyTask.endAt || null;
  loyaltyTask.type = data.type || loyaltyTask.type;
  loyaltyTask.sortOrder = data.sortOrder || loyaltyTask.sortOrder || 0;
  loyaltyTask.required = data.required ?? (loyaltyTask.required || false);
  loyaltyTask.body = bodyMapping(data.type || loyaltyTask.type, data);

  return loyaltyTask;
};

const dataToLoyaltyTask = (createTaskDto: CreateLoyaltyTaskDto) => {
  return loyaltyTaskMapping(new LoyaltyTask(), createTaskDto);
};

const bodyMapping = (type: LoyaltyTaskType, data): LoyaltyTaskBody => {
  switch (type) {
    case LoyaltyTaskType.VisitLink:
    case LoyaltyTaskType.Medium:
      return {
        link: data.link,
        description: data.description || null,
      };
    case LoyaltyTaskType.ReferralLink:
      return {
        redirectLink: data.redirectLink,
        description: data.description || null,
      };
    case LoyaltyTaskType.Quiz:
      return {
        description: data.description,
        answers: data.answers,
        languages: data.languages,
        maxAnswers: data.maxAnswers,
      };
    case LoyaltyTaskType.FollowTwitter:
      return {
        username: data.username,
        userId: data.userId,
        description: data.description || null,
      };
    case LoyaltyTaskType.MentionTwitter:
      return {
        mentionUserId: data.mentionUserId,
        mentionUserName: data.mentionUserName,
        description: data.description || null,
        additionalProgram: data.additionalProgram || null,
      };
    case LoyaltyTaskType.TweetTwitter:
      return {
        tweetText: data.tweetText,
        description: data.description || null,
      };
    case LoyaltyTaskType.ReTweetTwitter:
      return {
        tweetId: data.tweetId,
        description: data.description || null,
      };
    case LoyaltyTaskType.ReTweetQuoteTwitter:
      return {
        tweetId: data.tweetId,
        description: data.description || null,
        additionalProgram: data.additionalProgram || null,
      };
    case LoyaltyTaskType.LikeTweetTwitter:
      return {
        tweetId: data.tweetId,
        description: data.description || null,
      };
    case LoyaltyTaskType.CommentTweetTwitter:
      return {
        tweetId: data.tweetId,
        description: data.description || null,
      };
    case LoyaltyTaskType.Suggestion:
      return {
        description: data.description,
      };
    case LoyaltyTaskType.Email:
      return {
        description: data.description,
      };
    case LoyaltyTaskType.JoinDiscord:
      return {
        serverId: data.serverId,
        inviteLink: data.inviteLink,
        description: data.description || null,
      };
    case LoyaltyTaskType.RoleDiscord:
      return {
        serverId: data.serverId,
        roleId: data.roleId,
        roleName: data.roleName,
        description: data.description || null,
      };
    case LoyaltyTaskType.Partner:
      return {
        partnerTask: data.partnerTask,
        description: data.description || null,
      };
    case LoyaltyTaskType.CheckSpaceTwitter:
      return {
        redirectLink: data.redirectLink,
        description: data.description || null,
      };
    case LoyaltyTaskType.JoinTelegram:
      return {
        description: data.description || null,
        chatId: data.chatId,
        inviteLink: data.inviteLink,
      };
    case LoyaltyTaskType.SignUp:
      return {
        description: data.description,
        isOnboardingTask: data.isOnboardingTask,
        onboardingTitle: data.onboardingTitle,
        onboardingDescription: data.onboardingDescription,
      };
    case LoyaltyTaskType.WatchVideo:
      return {
        description: data.description,
        videoId: data.videoId,
        onboardingTitle: data.onboardingTitle,
        onboardingDescription: data.onboardingDescription,
        isOnboardingTask: data.isOnboardingTask,
      };
    case LoyaltyTaskType.CompletedOnboarding:
      return {
        description: data.description,
        isOnboardingTask: true,
        buttonText: data.buttonText,
        linkTitle: data.linkTitle,
      };
    case LoyaltyTaskType.Token:
      return {
        description: data.description,
        address: data.address,
        minTokenAmount: data.minTokenAmount,
        chainId: data.chainId,
      };
    case LoyaltyTaskType.NFT:
      return {
        description: data.description,
        address: data.address,
        minTokenAmount: data.minTokenAmount,
        chainId: data.chainId,
        standard: data.standard,
      };
    case LoyaltyTaskType.BlockchainUser:
      return {
        description: data.description,
        minTransactions: data.minTransactions,
        chainId: data.chainId,
      };
    case LoyaltyTaskType.ValueHolder:
      return {
        description: data.description,
        minUSDValue: data.minUSDValue,
        chainId: data.chainId,
      };
    case LoyaltyTaskType.NativeHolder:
      return {
        description: data.description,
        minValue: data.minValue,
        chainId: data.chainId,
      };
    case LoyaltyTaskType.Daily:
      return {
        description: data.description,
        subTasks: data.subTasks.map((subTask, id) => ({
          ...subTask,
          id,
        })),
      };
    case LoyaltyTaskType.CustomWebhook: {
      return {
        description: data.description,
        webhookDetails: data.webhookDetails,
      };
    }
    case LoyaltyTaskType.DEXLiquidityProvider:
      return {
        contractAddress: data.contractAddress,
        description: data.description,
        chainId: data.chainId,
        methodAbi: data.methodAbi,
      };
    case LoyaltyTaskType.ImageUpload:
      return {
        description: data.description,
      };
    case LoyaltyTaskType.Invite:
      return {
        description: data.description,
        scorePercentage: data.scorePercentage,
      };
    case LoyaltyTaskType.Bridge:
      return {
        bridgeAddress: data.bridgeAddress,
        description: data.description,
        chainId: data.chainId,
        methodAbi: data.methodAbi,
        tokenAddress: data.tokenAddress,
        threshold: data.threshold || 0,
      };
    case LoyaltyTaskType.GitCoin: {
      const body: any = {
        description: data.description,
      };
      if (data.gitCoinScorerId) body.gitCoinScorerId = data.gitCoinScorerId;

      if (data.gitCoinApiKey) {
        body.gitCoinApiKey = data.gitCoinApiKey;
      }

      return body;
    }
  }
};

export const createLoyaltyTask = async (
  loyaltyProjectId: LoyaltyProject['id'],
  createTaskDto: CreateLoyaltyTaskDto,
) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  if (createTaskDto.type === LoyaltyTaskType.MentionTwitter && !createTaskDto.mentionUserId) {
    createTaskDto.mentionUserId = await twitterApiService.fetchTwitterIdByUsername(createTaskDto.mentionUserName);
  }

  if (createTaskDto.type === LoyaltyTaskType.FollowTwitter && !createTaskDto.userId) {
    createTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(createTaskDto.username);
  }

  if (createTaskDto.type === LoyaltyTaskType.Partner && !createTaskDto.partnerTask.projectLink) {
    createTaskDto.partnerTask.projectLink = await getPartnerLinkTitle(createTaskDto.partnerTask.projectId);
  }
  if (createTaskDto.type === LoyaltyTaskType.CompletedOnboarding) {
    createTaskDto.points = 0;
  }
  if (createTaskDto.type === LoyaltyTaskType.Invite) {
    createTaskDto.points = 0;
  }

  if (
    createTaskDto.type === LoyaltyTaskType.Invite &&
    createTaskDto.scorePercentage &&
    createTaskDto.scorePercentage > 100
  ) {
    throw new Error('Check if request correct: score Percentage should be less or equal than 100');
  }

  const loyaltyTask = dataToLoyaltyTask(createTaskDto);
  loyaltyTask.loyaltyProjectId = loyaltyProjectId;
  loyaltyTask.localizationId = `${Date.now().toString(36)}-${Math.random().toString(36).substring(2)}`;
  loyaltyTask.taskProgress = [];
  const savedLoyaltyProject = await getRepository(LoyaltyTask).save(loyaltyTask);

  return { taskId: savedLoyaltyProject.id, localizationId: loyaltyTask.localizationId };
};

export const updateLoyaltyTask = async (
  loyaltyProjectId: LoyaltyProject['id'],
  loyaltyTaskId: LoyaltyTask['id'],
  updateTaskDto: UpdateLoyaltyTaskDto,
) => {
  const loyaltyTask = await getLoyaltyTaskWithBody(loyaltyProjectId, loyaltyTaskId);

  if (
    updateTaskDto.type === LoyaltyTaskType.MentionTwitter &&
    !updateTaskDto.mentionUserId &&
    updateTaskDto.mentionUserName
  ) {
    updateTaskDto.mentionUserId = await twitterApiService.fetchTwitterIdByUsername(updateTaskDto.mentionUserName);
  }

  if (updateTaskDto.type === LoyaltyTaskType.FollowTwitter && !updateTaskDto.userId && updateTaskDto.username) {
    updateTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(updateTaskDto.username);
  }
  if (updateTaskDto.type && updateTaskDto.type !== loyaltyTask.type && !isBodyValid(updateTaskDto))
    throw new WrongParameterError(`body doesn't have required fields with this type`);

  if (
    updateTaskDto.type === LoyaltyTaskType.Invite &&
    updateTaskDto.scorePercentage &&
    updateTaskDto.scorePercentage > 100
  ) {
    throw new Error('Check if request correct: score Percentage should be less or equal than 100');
  }

  const updatedLoyaltyTask = loyaltyTaskMapping(loyaltyTask, { ...loyaltyTask, ...loyaltyTask.body, ...updateTaskDto });

  return getRepository(LoyaltyTask).save(updatedLoyaltyTask);
};

export const getLoyaltyTasks = async (loyaltyProjectId: LoyaltyProject['id']) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  const loyaltyTasks = await getRepository(LoyaltyTask).find({
    where: {
      loyaltyProjectId,
    },
  });

  return loyaltyTasks.map((aTask) => loyaltyTaskBodyMapping(aTask));
};

export const getLoyaltyTask = async (loyaltyProjectId: LoyaltyProject['id'], loyaltyTaskId: LoyaltyTask['id']) => {
  const loyaltyTask = await getLoyaltyTaskWithBody(loyaltyProjectId, loyaltyTaskId);

  return loyaltyTaskBodyMapping(loyaltyTask);
};

const getLoyaltyTaskWithBody = async (loyaltyProjectId: LoyaltyProject['id'], loyaltyTaskId: LoyaltyTask['id']) => {
  const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

  const loyaltyTask = await getRepository(LoyaltyTask).findOne({
    where: {
      loyaltyProjectId,
      id: loyaltyTaskId,
    },
  });

  if (!loyaltyTask) throw new WrongParameterError(`loyaltyTask doesn't exist`);

  return loyaltyTask;
};

const loyaltyTaskBodyMapping = (aTask: LoyaltyTask) => {
  const fields = bodyMapping(aTask.type, aTask.body);

  return {
    id: aTask.id,
    title: aTask.title,
    points: aTask.points,
    startAt: aTask.startAt,
    endAt: aTask.endAt,
    type: aTask.type,
    ...fields,
  };
};

const isBodyValid = (updateTaskDto: UpdateLoyaltyTaskDto) => {
  if (!updateTaskDto.type) return false;

  let isValidBody = true;
  const newBody = bodyMapping(updateTaskDto.type, updateTaskDto);

  Object.keys(newBody).forEach((aKey) => {
    if (newBody[aKey] === undefined) isValidBody = false;
  });

  return isValidBody;
};

export const deleteLoyaltyTask = async (loyaltyProjectId: LoyaltyProject['id'], loyaltyTaskId: LoyaltyTask['id']) => {
  const loyaltyTask = await getLoyaltyTask(loyaltyProjectId, loyaltyTaskId);

  return getRepository(LoyaltyTask).delete(loyaltyTask.id);
};

const getPartnerLinkTitle = async (partnerId: number) => {
  const loyaltyProject = await getRepository(LoyaltyProject).findOne(partnerId);
  if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);
  return loyaltyProject.linkTitle;
};

export const checkIsCompletedOrResetTelegramAndDiscordTasks = async () => {
  const taskProgresses: TaskProgress[] = await taskProgressModel.findAll();

  for (const taskProgress of taskProgresses) {
    if (
      taskProgress.loyaltyTask.type == LoyaltyTaskType.JoinDiscord ||
      taskProgress.loyaltyTask.type == LoyaltyTaskType.JoinTelegram
    ) {
      await new Promise<void>((resolve) => {
        setTimeout(async () => {
          await processTask(taskProgress);
          resolve();
        }, 1500); // 1,5 second in milliseconds
      });
    }
  }
};

const processTask = async (taskProgress: TaskProgress) => {
  try {
    const currDate = new Date();
    const endAtDate = new Date(taskProgress.loyaltyProject.endAt);
    const diffInMillis = Math.abs(endAtDate.getTime() - currDate.getTime());

    if (diffInMillis <= 3600000 && diffInMillis >= 0 && taskProgress.loyaltyTask.type == LoyaltyTaskType.JoinTelegram) {
      const status = await isJoinTelegramLoyaltyTask(taskProgress.investorId, taskProgress.loyaltyTask);
      if (!status) {
        taskProgress.earnedPoints = 0;
        await taskProgressModel.save([taskProgress]);
        await dataDogLogger.info({
          originalUrl: `cronjob-telegram-points-set-to-0 taskProgress: ${taskProgress.id}`,
        });
      }
    }

    if (diffInMillis <= 3600000 && diffInMillis >= 0 && taskProgress.loyaltyTask.type == LoyaltyTaskType.JoinDiscord) {
      const status = await isJoinDiscordLoyaltyTask(taskProgress.investorId, taskProgress.loyaltyTask);
      if (!status) {
        taskProgress.earnedPoints = 0;
        await taskProgressModel.save([taskProgress]);
        await dataDogLogger.info({ originalUrl: `cronjob-discord-points-set-to-0 taskProgress: ${taskProgress.id}` });
      }
    }
  } catch (err) {
    dataDogLogger.error({ originalUrl: `cronjob-checkIsCompletedOrResetTelegramAndDiscordTasks, ${err}` });
  }
};
