export class CreatePartnerProjectDto {
  linkTitle!: string;
  name!: string;
  logo?: string | null;
  verificationIcon?: boolean | null;
  localizationId?: string;
  shortDescription?: string;
  projectDescription?: string;
  socialDescription?: string;
}
export class UpdatePartnerProjectDto {
  linkTitle?: string;
  name?: string;
  logo?: string | null;
  verificationIcon?: boolean | null;
  localizationId?: string;
  shortDescription?: string;
  projectDescription?: string;
  socialDescription?: string;
}
