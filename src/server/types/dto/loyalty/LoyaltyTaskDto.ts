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
  CreateNativeHolderLoyaltyTaskDto,
  CreateValueHolderLoyaltyTaskDto,
  CreateBlockchainUserLoyaltyTaskDto,
  UpdateBlockchainUserLoyaltyTaskDto,
  UpdateValueHolderLoyaltyTaskDto,
  UpdateNativeHolderLoyaltyTaskDto,
  CreateDailyTasksDto,
  UpdateDailyTasksDto,
  CreateDEXLiquidityProviderTaskDTO,
  UpdateDEXLiquidityProviderTaskDTO,
  CreateImageUploadTaskDTO,
  UploadImageUploadTaskDTO,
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
  | CreateBlockchainUserLoyaltyTaskDto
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
  | CreateNativeHolderLoyaltyTaskDto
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
  | CreateValueHolderLoyaltyTaskDto
  | CreateVisitLinkLoyaltyTaskDto
  | CreateWatchVideoLoyaltyTaskDto
  | CreateDailyTasksDto
  | CreateDEXLiquidityProviderTaskDTO
  | CreateImageUploadTaskDTO;

export type UpdateLoyaltyTaskDto =
  | UpdateBlockchainUserLoyaltyTaskDto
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
  | UpdateNativeHolderLoyaltyTaskDto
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
  | UpdateValueHolderLoyaltyTaskDto
  | UpdateVisitLinkLoyaltyTaskDto
  | UpdateWatchVideoLoyaltyTaskDto
  | UpdateDEXLiquidityProviderTaskDTO
  | UpdateDailyTasksDto
  | UploadImageUploadTaskDTO;

export const UpdateLoyaltyTaskDtoTypes = [
  UpdateBlockchainUserLoyaltyTaskDto,
  UpdateCheckSpaceTwitterLoyaltyTaskDto,
  UpdateCompletedOnboardingLoyaltyTaskDto,
  UpdateEmailLoyaltyTaskDto,
  UpdateFollowTwitterLoyaltyTaskDto,
  UpdateFulfilledLoyaltyTaskDto,
  UpdateJoinDiscordLoyaltyTaskDto,
  UpdateJoinTelegramLoyaltyTaskDto,
  UpdateMediumLoyaltyTaskDto,
  UpdateMentionTwitterLoyaltyTaskDto,
  UpdateMultipleSuggestionLoyaltyTaskDto,
  UpdateNativeHolderLoyaltyTaskDto,
  UpdateNFTLoyaltyTaskDto,
  UpdatePartnerLoyaltyTaskDto,
  UpdateReferralLinkLoyaltyTaskDto,
  UpdateReTweetQuoteTwitterLoyaltyTaskDto,
  UpdateReTweetTwitterLoyaltyTaskDto,
  UpdateRoleDiscordLoyaltyTaskDto,
  UpdateSignUpLoyaltyTaskDto,
  UpdateSuggestionLoyaltyTaskDto,
  UpdateTokenLoyaltyTaskDto,
  UpdateTweetTwitterLoyaltyTaskDto,
  UpdateValueHolderLoyaltyTaskDto,
  UpdateVisitLinkLoyaltyTaskDto,
  UpdateWatchVideoLoyaltyTaskDto,
  UpdateDailyTasksDto,
];
