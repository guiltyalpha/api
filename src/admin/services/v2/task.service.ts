import { LoyaltyTaskType } from '../../types/interfaces/loyalty';
import { QuestTaskBody } from '../../../db/entity/v2/QuestTaskBody';

export class TaskService {
  constructor() {}

  bodyMapping(type: LoyaltyTaskType, data): QuestTaskBody {
    switch (type) {
      case LoyaltyTaskType.VisitLink:
      case LoyaltyTaskType.Medium:
        return {
          link: data.link,
          // description: data.description || null,
        };
      case LoyaltyTaskType.ReferralLink:
        return {
          redirectLink: data.redirectLink,
          // description: data.description || null,
        };
      case LoyaltyTaskType.Fulfilled:
        return {
          // description: data.description,
          answers: data.answers,
        };
      case LoyaltyTaskType.FollowTwitter:
        return {
          username: data.username,
          userId: data.userId,
          // description: data.description || null,
        };
      case LoyaltyTaskType.MentionTwitter:
        return {
          mentionUserId: data.mentionUserId,
          mentionUserName: data.mentionUserName,
          description: data.description || null,
          additionalProgram: data.additionalProgram || null,
        };
      // case LoyaltyTaskType.TweetTwitter:
      //   return {
      //     tweetText: data.tweetText,
      //     description: data.description || null,
      //   };
      case LoyaltyTaskType.ReTweetTwitter:
        return {
          tweetId: data.tweetId,
          // description: data.description || null,
        };
      case LoyaltyTaskType.ReTweetQuoteTwitter:
        return {
          tweetId: data.tweetId,
          // description: data.description || null,
          additionalProgram: data.additionalProgram || null,
        };
      // case LoyaltyTaskType.Suggestion:
      //   return {
      //     description: data.description,
      //   };
      case LoyaltyTaskType.MultipleSuggestion:
        return {
          // description: data.description,
          attempts: data.attempts,
          pointsPerConfirmed: data.pointsPerConfirmed,
        };
      // case LoyaltyTaskType.Email:
      //   return {
      //     description: data.description,
      //   };
      case LoyaltyTaskType.JoinDiscord:
        return {
          chatId: data.serverId,
          inviteLink: data.inviteLink,
          // description: data.description || null,
        };
      case LoyaltyTaskType.RoleDiscord:
        return {
          serverId: data.serverId,
          roleId: data.roleId,
          roleName: data.roleName,
          // description: data.description || null,
        };
      // case LoyaltyTaskType.Partner:
      //   return {
      //     partnerTask: data.partnerTask,
      //     description: data.description || null,
      //   };
      case LoyaltyTaskType.JoinTelegram:
        return {
          // description: data.description || null,
          chatId: data.chatId,
          inviteLink: data.inviteLink,
        };
      case LoyaltyTaskType.SignUp:
        return {
          // description: data.description,
          isOnboardingTask: data.isOnboardingTask,
          onboardingTitle: data.onboardingTitle,
          onboardingDescription: data.onboardingDescription,
        };
      case LoyaltyTaskType.WatchVideo:
        return {
          // description: data.description,
          videoId: data.videoId,
          onboardingTitle: data.onboardingTitle,
          onboardingDescription: data.onboardingDescription,
          isOnboardingTask: data.isOnboardingTask,
        };
      case LoyaltyTaskType.CompletedOnboarding:
        return {
          // description: data.description,
          isOnboardingTask: true,
          buttonText: data.buttonText,
          linkTitle: data.linkTitle,
        };
    }
  }
}
