interface VisitLinkLoyaltyTaskBody {
  link: string;
}

interface ReferralLinkLoyaltyTaskBody {
  redirectLink: string;
}

interface FullfiledLoyaltyTaskBody {
  desciption: string;
  answers: Array<string>;
}

interface FollowTwitterLoyaltyTaskBody {
  username: string;
}

interface MentionTwitterLoyaltyTaskBody {
  username: string;
}

interface TweetTwitterLoyaltyTaskBody {
  tweetText: string;
}

interface ReTweetTwitterLoyaltyTaskBody {
  tweetId: string;
}

interface SuggestionLoyaltyTaskBody {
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
