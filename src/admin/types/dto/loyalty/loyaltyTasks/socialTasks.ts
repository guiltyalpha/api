import { AdditionalProgram, LoyaltyTaskType } from '../../../../../server/types/interfaces/loyalty';
import { CreatingLoyaltyTaskDto, UpdatingLoyaltyTaskDto } from './loyaltyTask';

// FollowTwitter ------- START
export class CreateFollowTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.FollowTwitter;
  username!: string;
  userId?: string | null;
  description?: string | null;
}

export class UpdateFollowTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.FollowTwitter;
  username?: string | null;
  userId?: string | null;
  description?: string | null;
}
// FollowTwitter --------- END

// MentionTwitter ------- START
export class CreateMentionTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.MentionTwitter;
  description?: string | null;
  mentionUserName!: string;
  mentionUserId?: string | null;
  additionalProgram?: AdditionalProgram | null;
}

export class UpdateMentionTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.MentionTwitter;
  description?: string | null;
  mentionUserId?: string | null;
  mentionUserName?: string | null;
  additionalProgram?: AdditionalProgram | null;
}
// MentionTwitter --------- END

// TweetTwitter ------- START
export class CreateTweetTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.TweetTwitter;
  tweetText!: string;
  description?: string | null;
}

export class UpdateTweetTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.TweetTwitter;
  tweetText?: string;
  description?: string | null;
}
// TweetTwitter --------- END

// ReTweetTwitter ------- START
export class CreateReTweetTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.ReTweetTwitter;
  tweetId!: string;
  description?: string | null;
}

export class UpdateReTweetTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.ReTweetTwitter;
  tweetId?: string;
  description?: string | null;
}
// ReTweetTwitter --------- END
// ReTweetQuoteTwitter ------- START
export class CreateReTweetQuoteTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.ReTweetQuoteTwitter;
  tweetId!: string;
  description?: string | null;
  additionalProgram?: AdditionalProgram | null;
}

export class UpdateReTweetQuoteTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.ReTweetQuoteTwitter;
  tweetId?: string;
  description?: string | null;
  additionalProgram?: AdditionalProgram | null;
}
// ReTweetQuoteTwitter --------- END

// CheckSpaceTwitter ------- START
export class CreateCheckSpaceTwitterLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.CheckSpaceTwitter;
  description?: string | null;
  redirectLink!: string;
}

export class UpdateCheckSpaceTwitterLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.CheckSpaceTwitter;
  description?: string | null;
  redirectLink?: string;
}
// CheckSpaceTwitter --------- END

// JoinDiscord ------- START
export class CreateJoinDiscordLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.JoinDiscord;
  /**
   *
   * @minLength 1
   */
  serverId!: string;
  inviteLink!: string;
  description?: string | null;
}

export class UpdateJoinDiscordLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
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
export class CreateRoleDiscordLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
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

export class UpdateRoleDiscordLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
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

// Medium ---------- START
export class CreateMediumLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Medium;
  link!: string;
  description?: string | null;
}

export class UpdateMediumLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Medium;
  link?: string;
  description?: string | null;
}
// Medium ------------ END

// JoinTelegram ------- START
export class CreateJoinTelegramLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.JoinTelegram;
  description?: string | null;
  chatId!: string;
  inviteLink!: string;
}

export class UpdateJoinTelegramLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.JoinTelegram;
  description?: string | null;
  chatId?: string;
  inviteLink?: string;
}
// JoinTelegram --------- END
