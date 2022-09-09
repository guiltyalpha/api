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

export type LoyaltyTaskBody = VisitLinkLoyaltyTaskBody | FullfiledLoyaltyTaskBody | ReferralLinkLoyaltyTaskBody;
