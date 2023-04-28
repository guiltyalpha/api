import {
  CreateCompletedOnboardingLoyaltyTaskDto,
  CreateFulfilledLoyaltyTaskDto,
  CreateNFTLoyaltyTaskDto,
  CreatePartnerLoyaltyTaskDto,
  CreateReferralLinkLoyaltyTaskDto,
  CreateSignUpLoyaltyTaskDto,
  CreateTokenLoyaltyTaskDto,
  CreateVisitLinkLoyaltyTaskDto,
  CreateWatchVideoLoyaltyTaskDto,
  UpdateCompletedOnboardingLoyaltyTaskDto,
  UpdateFulfilledLoyaltyTaskDto,
  UpdateNFTLoyaltyTaskDto,
  UpdatePartnerLoyaltyTaskDto,
  UpdateReferralLinkLoyaltyTaskDto,
  UpdateSignUpLoyaltyTaskDto,
  UpdateTokenLoyaltyTaskDto,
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
  | CreateCheckSpaceTwitterLoyaltyTaskDto
  | CreateCompletedOnboardingLoyaltyTaskDto
  | CreateEmailLoyaltyTaskDto
  | CreateFollowTwitterLoyaltyTaskDto
  | CreateFulfilledLoyaltyTaskDto
  | CreateJoinDiscordLoyaltyTaskDto
  | CreateJoinTelegramLoyaltyTaskDto
  | CreateMediumLoyaltyTaskDto
  | CreateMentionTwitterLoyaltyTaskDto
  | CreateMultipleSuggestionLoyaltyTaskDto
  | CreateNFTLoyaltyTaskDto
  | CreatePartnerLoyaltyTaskDto
  | CreateReferralLinkLoyaltyTaskDto
  | CreateReTweetQuoteTwitterLoyaltyTaskDto
  | CreateReTweetTwitterLoyaltyTaskDto
  | CreateRoleDiscordLoyaltyTaskDto
  | CreateSignUpLoyaltyTaskDto
  | CreateSuggestionLoyaltyTaskDto
  | CreateTokenLoyaltyTaskDto
  | CreateTweetTwitterLoyaltyTaskDto
  | CreateVisitLinkLoyaltyTaskDto
  | CreateWatchVideoLoyaltyTaskDto;

export type UpdateLoyaltyTaskDto =
  | UpdateCheckSpaceTwitterLoyaltyTaskDto
  | UpdateCompletedOnboardingLoyaltyTaskDto
  | UpdateEmailLoyaltyTaskDto
  | UpdateFollowTwitterLoyaltyTaskDto
  | UpdateFulfilledLoyaltyTaskDto
  | UpdateJoinDiscordLoyaltyTaskDto
  | UpdateJoinTelegramLoyaltyTaskDto
  | UpdateMediumLoyaltyTaskDto
  | UpdateMentionTwitterLoyaltyTaskDto
  | UpdateMultipleSuggestionLoyaltyTaskDto
  | UpdateNFTLoyaltyTaskDto
  | UpdatePartnerLoyaltyTaskDto
  | UpdateReferralLinkLoyaltyTaskDto
  | UpdateReTweetQuoteTwitterLoyaltyTaskDto
  | UpdateReTweetTwitterLoyaltyTaskDto
  | UpdateRoleDiscordLoyaltyTaskDto
  | UpdateSignUpLoyaltyTaskDto
  | UpdateSuggestionLoyaltyTaskDto
  | UpdateTokenLoyaltyTaskDto
  | UpdateTweetTwitterLoyaltyTaskDto
  | UpdateVisitLinkLoyaltyTaskDto
  | UpdateWatchVideoLoyaltyTaskDto;
