import {
  CreateBlockchainUserLoyaltyTaskDto,
  CreateCompletedOnboardingLoyaltyTaskDto,
  CreateFulfilledLoyaltyTaskDto,
  CreateNFTokenLoyaltyTaskDto,
  CreatePartnerLoyaltyTaskDto,
  CreateReferralLinkLoyaltyTaskDto,
  CreateSignUpLoyaltyTaskDto,
  CreateTokenLoyaltyTaskDto,
  CreateValueHolderTaskBodyLoyaltyTaskDto,
  CreateVisitLinkLoyaltyTaskDto,
  CreateWatchVideoLoyaltyTaskDto,
  UpdateCompletedOnboardingLoyaltyTaskDto,
  UpdateFulfilledLoyaltyTaskDto,
  UpdatePartnerLoyaltyTaskDto,
  UpdateReferralLinkLoyaltyTaskDto,
  UpdateSignUpLoyaltyTaskDto,
  UpdateVisitLinkLoyaltyTaskDto,
  UpdateWatchVideoLoyaltyTaskDto,
} from './loyaltyTasks/loyaltyTask';
import {
  CreateCheckSpaceTwitterLoyaltyTaskDto,
  CreateFollowTwitterLoyaltyTaskDto,
  CreateJoinDiscordLoyaltyTaskDto,
  CreateJoinTelegramLoyaltyTaskDto,
  CreateMediumLoyaltyTaskDto,
  CreateMentionTwitterLoyaltyTaskDto,
  CreateReTweetQuoteTwitterLoyaltyTaskDto,
  CreateReTweetTwitterLoyaltyTaskDto,
  CreateRoleDiscordLoyaltyTaskDto,
  CreateTweetTwitterLoyaltyTaskDto,
  UpdateCheckSpaceTwitterLoyaltyTaskDto,
  UpdateFollowTwitterLoyaltyTaskDto,
  UpdateJoinDiscordLoyaltyTaskDto,
  UpdateJoinTelegramLoyaltyTaskDto,
  UpdateMediumLoyaltyTaskDto,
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
  | CreateMediumLoyaltyTaskDto
  | CreateFulfilledLoyaltyTaskDto
  | CreateReferralLinkLoyaltyTaskDto
  | CreateFollowTwitterLoyaltyTaskDto
  | CreateMentionTwitterLoyaltyTaskDto
  | CreateTweetTwitterLoyaltyTaskDto
  | CreateReTweetTwitterLoyaltyTaskDto
  | CreateReTweetQuoteTwitterLoyaltyTaskDto
  | CreateCheckSpaceTwitterLoyaltyTaskDto
  | CreateSuggestionLoyaltyTaskDto
  | CreateMultipleSuggestionLoyaltyTaskDto
  | CreateJoinDiscordLoyaltyTaskDto
  | CreateRoleDiscordLoyaltyTaskDto
  | CreateEmailLoyaltyTaskDto
  | CreatePartnerLoyaltyTaskDto
  | CreateJoinTelegramLoyaltyTaskDto
  | CreateSignUpLoyaltyTaskDto
  | CreateWatchVideoLoyaltyTaskDto
  | CreateCompletedOnboardingLoyaltyTaskDto
  | CreateTokenLoyaltyTaskDto
  | CreateNFTokenLoyaltyTaskDto
  | CreateBlockchainUserLoyaltyTaskDto
  | CreateValueHolderTaskBodyLoyaltyTaskDto;

export type UpdateLoyaltyTaskDto =
  | UpdateVisitLinkLoyaltyTaskDto
  | UpdateMediumLoyaltyTaskDto
  | UpdateFulfilledLoyaltyTaskDto
  | UpdateReferralLinkLoyaltyTaskDto
  | UpdateFollowTwitterLoyaltyTaskDto
  | UpdateMentionTwitterLoyaltyTaskDto
  | UpdateTweetTwitterLoyaltyTaskDto
  | UpdateReTweetTwitterLoyaltyTaskDto
  | UpdateReTweetQuoteTwitterLoyaltyTaskDto
  | UpdateCheckSpaceTwitterLoyaltyTaskDto
  | UpdateSuggestionLoyaltyTaskDto
  | UpdateMultipleSuggestionLoyaltyTaskDto
  | UpdateJoinDiscordLoyaltyTaskDto
  | UpdateRoleDiscordLoyaltyTaskDto
  | UpdateEmailLoyaltyTaskDto
  | UpdatePartnerLoyaltyTaskDto
  | UpdateJoinTelegramLoyaltyTaskDto
  | UpdateSignUpLoyaltyTaskDto
  | UpdateWatchVideoLoyaltyTaskDto
  | UpdateCompletedOnboardingLoyaltyTaskDto;
