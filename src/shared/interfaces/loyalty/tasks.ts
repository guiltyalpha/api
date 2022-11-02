import { AdditionalProgram } from './index';

export interface VisitLinkLoyaltyTaskBody {
  link: string;
  description: string | null;
}

export interface ReferralLinkLoyaltyTaskBody {
  redirectLink: string;
  description: string | null;
}

export interface FulfilledLoyaltyTaskBody {
  description: string;
  answers: Array<string>;
}

export interface FollowTwitterLoyaltyTaskBody {
  username: string;
  userId: string;
  description: string | null;
}

export interface MentionTwitterLoyaltyTaskBody {
  mentionUserId: string;
  mentionUserName: string;
  description: string | null;
  additionalProgram: AdditionalProgram | null;
}

export interface TweetTwitterLoyaltyTaskBody {
  tweetText: string;
  description: string | null;
}

export interface ReTweetTwitterLoyaltyTaskBody {
  tweetId: string;
  description: string | null;
}

export interface ReTweetQuoteTwitterLoyaltyTaskBody {
  tweetId: string;
  description: string | null;
  additionalProgram: AdditionalProgram | null;
}

export interface SuggestionLoyaltyTaskBody {
  description: string;
  email: string;
}

export interface MultipleSuggestionLoyaltyTaskBody {
  description: string;
  onReview: number[];
  confirmed: number[];
  rejected: number[];
}

export interface EmailLoyaltyTaskBody {
  description: string;
}

export interface JoinDiscordLoyaltyTaskBody {
  serverId: string;
  inviteLink: string;
  description: string | null;
}
export interface RoleDiscordLoyaltyTaskBody {
  serverId: string;
  roleId: string;
  roleName: string;
  description: string | null;
}
