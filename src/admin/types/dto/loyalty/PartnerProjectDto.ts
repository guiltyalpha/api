export class CreatePartnerProjectDto {
  linkTitle!: string;
  name!: string;
  linkTitle!: string;
  logo?: string | null;
  verificationIcon?: boolean | null;
  localizationId?: string;
  shortDescription?: string;
  projectDescription?: string;
  socialDescription?: string;
  investorId?: number;
}
export class UpdatePartnerProjectDto {
  linkTitle?: string;
  name?: string;
  logo?: string | null;
  linkTitle?: string;
  verificationIcon?: boolean | null;
  localizationId?: string;
  shortDescription?: string;
  projectDescription?: string;
  socialDescription?: string;
  investorId?: string;
}
