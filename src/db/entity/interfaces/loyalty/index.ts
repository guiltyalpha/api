export interface VisitLinkLoyaltyTaskBody {
  link: string;
}

export interface ReferralLinkLoyaltyTaskBody {
  redirectLink: string;
}

export interface FullfiledLoyaltyTaskBody {
  desciption: string;
  answers: Array<string>;
}

export interface FollowTwitterLoyaltyTaskBody {
  username: string;
}

export interface MentionTwitterLoyaltyTaskBody {
  mentionUserId: string;
}

export interface TweetTwitterLoyaltyTaskBody {
  tweetText: string;
}

export interface ReTweetTwitterLoyaltyTaskBody {
  tweetId: string;
}

export interface SuggestionLoyaltyTaskBody {
  desciption: string;
}

export type LoyaltyTaskBody =
  | VisitLinkLoyaltyTaskBody
  | FullfiledLoyaltyTaskBody
  | ReferralLinkLoyaltyTaskBody
  | FollowTwitterLoyaltyTaskBody
  | MentionTwitterLoyaltyTaskBody
  | TweetTwitterLoyaltyTaskBody
  | ReTweetTwitterLoyaltyTaskBody
  | SuggestionLoyaltyTaskBody;
