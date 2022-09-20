import { LoyaltyTaskType } from '../../../../shared/interfaces';

export type CreateLoyaltyTaskDto =
  | CreateVisitLinkLoyaltyTaskDto
  | CreateFulfilledLoyaltyTaskDto
  | CreateReferralLinkLoyaltyTaskDto
  | CreateFollowTwitterLoyaltyTaskDto
  | CreateMentionTwitterLoyaltyTaskDto
  | CreateTweetTwitterLoyaltyTaskDto
  | CreateReTweetTwitterLoyaltyTaskDto
  | CreateSuggestionLoyaltyTaskDto
  | CreateJoinDiscordLoyaltyTaskDto
  | CreateRoleDiscordLoyaltyTaskDto;

export type UpdateLoyaltyTaskDto =
  | UpdateVisitLinkLoyaltyTaskDto
  | UpdateFulfilledLoyaltyTaskDto
  | UpdateReferralLinkLoyaltyTaskDto
  | UpdateFollowTwitterLoyaltyTaskDto
  | UpdateMentionTwitterLoyaltyTaskDto
  | UpdateTweetTwitterLoyaltyTaskDto
  | UpdateReTweetTwitterLoyaltyTaskDto
  | UpdateSuggestionLoyaltyTaskDto
  | UpdateJoinDiscordLoyaltyTaskDto
  | UpdateRoleDiscordLoyaltyTaskDto;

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

// VisitLink ---------- START
class CreateVisitLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.VisitLink;
  link!: string;
}

class UpdateVisitLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.VisitLink;
  link?: string;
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
}

class UpdateReferralLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.ReferralLink;
  redirectLink?: string | null;
}
// ReferralLink --------- END

// FollowTwitter ------- START
class CreateFollowTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.FollowTwitter;
  username!: string;
}

class UpdateFollowTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.FollowTwitter;
  username?: string | null;
}
// FollowTwitter --------- END

// MentionTwitter ------- START
class CreateMentionTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.MentionTwitter;
  mentionUserName!: string;
  mentionUserId?: string | null;
}

class UpdateMentionTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.MentionTwitter;
  mentionUserId?: string | null;
  mentionUserName?: string | null;
}
// MentionTwitter --------- END

// TweetTwitter ------- START
class CreateTweetTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.TweetTwitter;
  tweetText!: string;
}

class UpdateTweetTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.TweetTwitter;
  tweetText?: string | null;
}
// TweetTwitter --------- END

// ReTweetTwitter ------- START
class CreateReTweetTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.ReTweetTwitter;
  tweetId!: string;
}

class UpdateReTweetTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.ReTweetTwitter;
  tweetId?: string | null;
}
// ReTweetTwitter --------- END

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

// JoinDiscord ------- START
class CreateJoinDiscordLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.JoinDiscord;
  serverId!: string;
  inviteLink!: string;
}

class UpdateJoinDiscordLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.JoinDiscord;
  serverId?: string;
  inviteLink?: string;
}
// JoinDiscord --------- END

// RoleDiscord ------- START
class CreateRoleDiscordLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.RoleDiscord;
  serverId!: string;
  roleId!: string;
  roleName!: string;
}

class UpdateRoleDiscordLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.RoleDiscord;
  serverId?: string;
  roleId?: string;
  roleName?: string;
}
// RoleDiscord --------- END
