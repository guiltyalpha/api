interface VisitLinkLoyaltyTaskBody {
  link: string;
}

interface FullfiledLoyaltyTaskBody {
  desciption: string;
  answers: Array<string>;
}

export type LoyaltyTaskBody = VisitLinkLoyaltyTaskBody | FullfiledLoyaltyTaskBody;
