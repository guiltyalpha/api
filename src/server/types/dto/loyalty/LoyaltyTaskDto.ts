import {
  CreateCompletedOnboardingLoyaltyTaskDto,
  CreateQuizLoyaltyTaskDto,
  CreateNFTLoyaltyTaskDto,
  CreatePartnerLoyaltyTaskDto,
  CreateReferralLinkLoyaltyTaskDto,
  CreateSignUpLoyaltyTaskDto,
  CreateTokenLoyaltyTaskDto,
  CreateVisitLinkLoyaltyTaskDto,
  CreateWatchVideoLoyaltyTaskDto,
  UpdateCompletedOnboardingLoyaltyTaskDto,
  UpdateQuizLoyaltyTaskDto,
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
  CreateInviteTaskDTO,
  UpdateInviteTaskDTO,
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
  CreateSuggestionLoyaltyTaskDto,
  UpdateEmailLoyaltyTaskDto,
  UpdateSuggestionLoyaltyTaskDto,
} from './loyaltyTasks/suggestions';

export type CreateLoyaltyTaskDto =
  | CreateBlockchainUserLoyaltyTaskDto
  | CreateCheckSpaceTwitterLoyaltyTaskDto
  | CreateCompletedOnboardingLoyaltyTaskDto
  | CreateEmailLoyaltyTaskDto
  | CreateFollowTwitterLoyaltyTaskDto
  | CreateQuizLoyaltyTaskDto
  | CreateJoinDiscordLoyaltyTaskDto
  | CreateJoinTelegramLoyaltyTaskDto
  | CreateMediumLoyaltyTaskDto
  | CreateMentionTwitterLoyaltyTaskDto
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
  | CreateImageUploadTaskDTO
  | CreateInviteTaskDTO;

export type UpdateLoyaltyTaskDto =
  | UpdateBlockchainUserLoyaltyTaskDto
  | UpdateCheckSpaceTwitterLoyaltyTaskDto
  | UpdateCompletedOnboardingLoyaltyTaskDto
  | UpdateEmailLoyaltyTaskDto
  | UpdateFollowTwitterLoyaltyTaskDto
  | UpdateQuizLoyaltyTaskDto
  | UpdateJoinDiscordLoyaltyTaskDto
  | UpdateJoinTelegramLoyaltyTaskDto
  | UpdateMediumLoyaltyTaskDto
  | UpdateMentionTwitterLoyaltyTaskDto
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
  | UploadImageUploadTaskDTO
  | UpdateInviteTaskDTO;

export const UpdateLoyaltyTaskDtoTypes = [
  UpdateBlockchainUserLoyaltyTaskDto,
  UpdateCheckSpaceTwitterLoyaltyTaskDto,
  UpdateCompletedOnboardingLoyaltyTaskDto,
  UpdateEmailLoyaltyTaskDto,
  UpdateFollowTwitterLoyaltyTaskDto,
  UpdateQuizLoyaltyTaskDto,
  UpdateJoinDiscordLoyaltyTaskDto,
  UpdateJoinTelegramLoyaltyTaskDto,
  UpdateMediumLoyaltyTaskDto,
  UpdateMentionTwitterLoyaltyTaskDto,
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
