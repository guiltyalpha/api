import {
  CreateFulfilledLoyaltyTaskDto,
  CreateReferralLinkLoyaltyTaskDto,
  CreateVisitLinkLoyaltyTaskDto,
  UpdateFulfilledLoyaltyTaskDto,
  UpdateReferralLinkLoyaltyTaskDto,
  UpdateVisitLinkLoyaltyTaskDto,
} from './loyaltyTasks/loyaltyTask';
import {
  CreateFollowTwitterLoyaltyTaskDto,
  CreateJoinDiscordLoyaltyTaskDto,
  CreateMentionTwitterLoyaltyTaskDto,
  CreateReTweetQuoteTwitterLoyaltyTaskDto,
  CreateReTweetTwitterLoyaltyTaskDto,
  CreateRoleDiscordLoyaltyTaskDto,
  CreateTweetTwitterLoyaltyTaskDto,
  UpdateFollowTwitterLoyaltyTaskDto,
  UpdateJoinDiscordLoyaltyTaskDto,
  UpdateMentionTwitterLoyaltyTaskDto,
  UpdateReTweetQuoteTwitterLoyaltyTaskDto,
  UpdateReTweetTwitterLoyaltyTaskDto,
  UpdateRoleDiscordLoyaltyTaskDto,
  UpdateTweetTwitterLoyaltyTaskDto,
} from './loyaltyTasks/socialTasks';
import {
  CreateEmailLoyaltyTaskDto,
  CreateMultipleSuggestionLoyaltyTaskDto,
  CreateSuggestionLoyaltyTaskDto,
  UpdateEmailLoyaltyTaskDto,
  UpdateMultipleSuggestionLoyaltyTaskDto,
  UpdateSuggestionLoyaltyTaskDto,
} from './loyaltyTasks/suggestions';

export type CreateLoyaltyTaskDto =
  | CreateVisitLinkLoyaltyTaskDto
  | CreateFulfilledLoyaltyTaskDto
  | CreateReferralLinkLoyaltyTaskDto
  | CreateFollowTwitterLoyaltyTaskDto
  | CreateMentionTwitterLoyaltyTaskDto
  | CreateTweetTwitterLoyaltyTaskDto
  | CreateReTweetTwitterLoyaltyTaskDto
  | CreateReTweetQuoteTwitterLoyaltyTaskDto
  | CreateSuggestionLoyaltyTaskDto
  | CreateMultipleSuggestionLoyaltyTaskDto
  | CreateJoinDiscordLoyaltyTaskDto
  | CreateRoleDiscordLoyaltyTaskDto
  | CreateEmailLoyaltyTaskDto;

export type UpdateLoyaltyTaskDto =
  | UpdateVisitLinkLoyaltyTaskDto
  | UpdateFulfilledLoyaltyTaskDto
  | UpdateReferralLinkLoyaltyTaskDto
  | UpdateFollowTwitterLoyaltyTaskDto
  | UpdateMentionTwitterLoyaltyTaskDto
  | UpdateTweetTwitterLoyaltyTaskDto
  | UpdateReTweetTwitterLoyaltyTaskDto
  | UpdateReTweetQuoteTwitterLoyaltyTaskDto
  | UpdateSuggestionLoyaltyTaskDto
  | UpdateMultipleSuggestionLoyaltyTaskDto
  | UpdateJoinDiscordLoyaltyTaskDto
  | UpdateRoleDiscordLoyaltyTaskDto
  | UpdateEmailLoyaltyTaskDto;
