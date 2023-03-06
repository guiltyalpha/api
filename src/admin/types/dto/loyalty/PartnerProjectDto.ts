export class CreatePartnerProjectDto {
  name!: string;
  logo?: string | null;
  verificationIcon?: boolean | null;
}
export class UpdatePartnerProjectDto {
  name?: string;
  logo?: string | null;
  verificationIcon?: boolean | null;
}
