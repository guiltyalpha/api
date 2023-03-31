import { IsUrl } from 'class-validator';

export class VisitLinkTask {
  @IsUrl()
  link: string;
}

export class ReferralLinkTask {
  @IsUrl()
  redirectLink: string;
}
