import { AdditionalProgram, LoyaltyTaskType, PartnerTask } from '../../../../shared/interfaces/loyalty';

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
  | CreateJoinDiscordLoyaltyTaskDto
  | CreateRoleDiscordLoyaltyTaskDto
  | CreateEmailLoyaltyTaskDto
  | CreatePartnerLoyaltyTaskDto
  | CreateJoinTelegramLoyaltyTaskDto;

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
  | UpdateJoinDiscordLoyaltyTaskDto
  | UpdateRoleDiscordLoyaltyTaskDto
  | UpdateEmailLoyaltyTaskDto
  | UpdatePartnerLoyaltyTaskDto
  | UpdateJoinTelegramLoyaltyTaskDto;

abstract class CreatingLoyaltyTaskDto {
  title!: string;
  points!: number;
  startAt?: Date | null;
  endAt?: Date | null;
}

abstract class UpdatingLoyaltyTaskDto {
  title?: string | null;
  points?: number | null;
  startAt?: Date | null;
  endAt?: Date | null;
}

// Medium ---------- START
class CreateMediumLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Medium;
  link!: string;
  description?: string | null;
}

class UpdateMediumLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Medium;
  link?: string;
  description?: string | null;
}
// Medium ------------ END

// VisitLink ---------- START
class CreateVisitLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.VisitLink;
  link!: string;
  description?: string | null;
}

class UpdateVisitLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.VisitLink;
  link?: string;
  description?: string | null;
}
// VisitLink ------------ END

// Fulfilled ---------- START
class CreateFulfilledLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Fulfilled;
  description!: string;
  answers!: Array<string>;
}

class UpdateFulfilledLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Fulfilled;
  description?: string | null;
  answers?: Array<string> | null;
}
// Fulfilled ------------ END

// ReferralLink ------- START
class CreateReferralLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.ReferralLink;
  redirectLink!: string;
  description?: string | null;
}

class UpdateReferralLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.ReferralLink;
  redirectLink?: string | null;
  description?: string | null;
}
// ReferralLink --------- END

// FollowTwitter ------- START
class CreateFollowTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.FollowTwitter;
  username!: string;
  userId?: string | null;
  description?: string | null;
}

class UpdateFollowTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.FollowTwitter;
  username?: string | null;
  userId?: string | null;
  description?: string | null;
}
// FollowTwitter --------- END

// MentionTwitter ------- START
class CreateMentionTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.MentionTwitter;
  description?: string | null;
  mentionUserName!: string;
  mentionUserId?: string | null;
  additionalProgram?: AdditionalProgram | null;
}

class UpdateMentionTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.MentionTwitter;
  description?: string | null;
  mentionUserId?: string | null;
  mentionUserName?: string | null;
  additionalProgram?: AdditionalProgram | null;
}
// MentionTwitter --------- END

// TweetTwitter ------- START
class CreateTweetTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.TweetTwitter;
  tweetText!: string;
  description?: string | null;
}

class UpdateTweetTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.TweetTwitter;
  tweetText?: string;
  description?: string | null;
}
// TweetTwitter --------- END

// ReTweetTwitter ------- START
class CreateReTweetTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.ReTweetTwitter;
  tweetId!: string;
  description?: string | null;
}

class UpdateReTweetTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.ReTweetTwitter;
  tweetId?: string;
  description?: string | null;
}
// ReTweetTwitter --------- END
// ReTweetQuoteTwitter ------- START
class CreateReTweetQuoteTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.ReTweetQuoteTwitter;
  tweetId!: string;
  description?: string | null;
  additionalProgram?: AdditionalProgram | null;
}

class UpdateReTweetQuoteTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.ReTweetQuoteTwitter;
  tweetId?: string;
  description?: string | null;
  additionalProgram?: AdditionalProgram | null;
}
// ReTweetQuoteTwitter --------- END

// Suggestion ------- START
class CreateSuggestionLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Suggestion;
  description!: string;
}

class UpdateSuggestionLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Suggestion;
  description?: string;
}
// Suggestion --------- END

// Email ------- START
class CreateEmailLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Email;
  description!: string;
}

class UpdateEmailLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Email;
  description?: string;
}
// Email --------- END

// JoinDiscord ------- START
class CreateJoinDiscordLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.JoinDiscord;
  /**
   *
   * @minLength 1
   */
  serverId!: string;
  inviteLink!: string;
  description?: string | null;
}

class UpdateJoinDiscordLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.JoinDiscord;
  /**
   *
   * @minLength 1
   */
  serverId?: string;
  inviteLink?: string;
  description?: string | null;
}
// JoinDiscord --------- END

// RoleDiscord ------- START
class CreateRoleDiscordLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.RoleDiscord;
  /**
   *
   * @minLength 1
   */
  serverId!: string;
  roleId!: string;
  roleName!: string;
  description?: string | null;
}

class UpdateRoleDiscordLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.RoleDiscord;
  /**
   *
   * @minLength 1
   */
  serverId?: string;
  roleId?: string;
  roleName?: string;
  description?: string | null;
}
// RoleDiscord --------- END

// Partner ------- START
class CreatePartnerLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Partner;
  description?: string | null;
  partnerTask!: PartnerTask;
}

class UpdatePartnerLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Partner;
  description?: string | null;
  partnerTask?: PartnerTask;
}
// Partner --------- END

// CheckSpaceTwitter ------- START
class CreateCheckSpaceTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.CheckSpaceTwitter;
  description?: string | null;
  redirectLink!: string;
}

class UpdateCheckSpaceTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.CheckSpaceTwitter;
  description?: string | null;
  redirectLink?: string;
}
// CheckSpaceTwitter --------- END

// JoinTelegram ------- START
class CreateJoinTelegramLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.JoinTelegram;
  description?: string | null;
  chatId!: string;
  inviteLink!: string;
}

class UpdateJoinTelegramLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.JoinTelegram;
  description?: string | null;
  chatId?: string;
  inviteLink?: string;
}
// JoinTelegram --------- END
